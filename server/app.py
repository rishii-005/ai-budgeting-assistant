import json
import os
import threading
import uuid
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ALLOWED_ORIGINS = {"http://localhost:5173", "http://127.0.0.1:5173"}
ROOT_DIR = Path(__file__).resolve().parent
DATA_DIR = ROOT_DIR / "data"
DATA_FILE = DATA_DIR / "budget_store.json"
STORE_LOCK = threading.Lock()

SAMPLE_EXPENSES = [
    {"id": "1", "title": "Groceries", "amount": 2800, "category": "Food", "date": "2026-04-15"},
    {"id": "2", "title": "Metro card", "amount": 900, "category": "Travel", "date": "2026-04-16"},
    {"id": "3", "title": "Sneakers", "amount": 4200, "category": "Shopping", "date": "2026-04-17"},
    {"id": "4", "title": "Internet bill", "amount": 999, "category": "Bills", "date": "2026-04-18"},
    {"id": "5", "title": "Movie night", "amount": 1250, "category": "Entertainment", "date": "2026-04-19"},
    {"id": "6", "title": "Online course", "amount": 1800, "category": "Education", "date": "2026-04-20"},
]
DEFAULT_STORE = {"budgetGoal": 25000, "expenses": SAMPLE_EXPENSES}


def load_env_file():
    env_path = ROOT_DIR.parent / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        key, value = stripped.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


load_env_file()

PORT = int(os.getenv("PORT", "5000"))
AI_PROVIDER = os.getenv("AI_PROVIDER", "mock").lower()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "qwen/qwen3-235b-a22b:free")
AI_BASE_URL = os.getenv("AI_BASE_URL", "https://openrouter.ai/api/v1/chat/completions")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


def ensure_store():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        DATA_FILE.write_text(json.dumps(DEFAULT_STORE, indent=2), encoding="utf-8")


def _safe_number(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def compute_totals(expenses, budget_goal):
    total = sum(_safe_number(expense.get("amount")) for expense in expenses)
    by_category = {}
    for expense in expenses:
        category = expense.get("category") or "Other"
        by_category[category] = by_category.get(category, 0) + _safe_number(expense.get("amount"))

    remaining = _safe_number(budget_goal) - total
    percent = 0
    if _safe_number(budget_goal) > 0:
        percent = min(round((total / _safe_number(budget_goal)) * 100), 999)

    return {
        "total": total,
        "remaining": remaining,
        "byCategory": by_category,
        "percentageUsed": percent,
        "isExceeded": _safe_number(budget_goal) > 0 and total > _safe_number(budget_goal),
    }


class BudgetStore:
    def __init__(self, file_path):
        self.file_path = file_path

    def _load(self):
        ensure_store()
        raw = self.file_path.read_text(encoding="utf-8")
        data = json.loads(raw)
        expenses = data.get("expenses", [])
        budget_goal = _safe_number(data.get("budgetGoal", 0))
        return {"expenses": expenses, "budgetGoal": budget_goal}

    def _save(self, data):
        self.file_path.write_text(json.dumps(data, indent=2), encoding="utf-8")

    def snapshot(self):
        with STORE_LOCK:
            data = self._load()
        totals = compute_totals(data["expenses"], data["budgetGoal"])
        return {"expenses": data["expenses"], "budgetGoal": data["budgetGoal"], "totals": totals}

    def add_expense(self, payload):
        with STORE_LOCK:
            data = self._load()
            expense = {
                "id": str(uuid.uuid4()),
                "title": str(payload.get("title", "")).strip(),
                "amount": _safe_number(payload.get("amount", 0)),
                "category": str(payload.get("category", "Other")).strip() or "Other",
                "date": str(payload.get("date", datetime.now().strftime("%Y-%m-%d"))),
            }
            data["expenses"] = [expense, *data["expenses"]]
            self._save(data)
        return self.snapshot()

    def delete_expense(self, expense_id):
        with STORE_LOCK:
            data = self._load()
            data["expenses"] = [e for e in data["expenses"] if e.get("id") != expense_id]
            self._save(data)
        return self.snapshot()

    def set_budget_goal(self, value):
        with STORE_LOCK:
            data = self._load()
            data["budgetGoal"] = _safe_number(value)
            self._save(data)
        return self.snapshot()

    def reset_sample(self):
        with STORE_LOCK:
            reset_data = {"budgetGoal": 25000, "expenses": SAMPLE_EXPENSES}
            self._save(reset_data)
        return self.snapshot()


store = BudgetStore(DATA_FILE)


def format_inr(value):
    return f"\u20b9{int(round(abs(_safe_number(value)))):,}"


def build_local_advice(message, expenses, budget_goal):
    total = sum(_safe_number(expense.get("amount")) for expense in expenses)
    by_category = {}
    for expense in expenses:
        category = expense.get("category", "Other")
        by_category[category] = by_category.get(category, 0) + _safe_number(expense.get("amount"))
    top_category = sorted(by_category.items(), key=lambda item: item[1], reverse=True)
    remaining = _safe_number(budget_goal) - total

    lines = [
        "I am running in Python demo mode, so here is a local AI-style budget review based on your data.",
        f"You have tracked {format_inr(total)} in spending"
        + (f" against a goal of {format_inr(budget_goal)}." if _safe_number(budget_goal) else "."),
    ]
    if top_category:
        lines.append(
            f"Your highest category is {top_category[0][0]} at {format_inr(top_category[0][1])}. "
            "Start there for the fastest savings."
        )
    else:
        lines.append("Add a few expenses first and I can make the advice more personal.")

    if remaining < 0:
        lines.append(
            f"You are over budget by {format_inr(remaining)}. Pause flexible spending for 48 hours, "
            "then move one non-essential category into a weekly cap."
        )
    else:
        lines.append(
            f"You still have {format_inr(remaining)} left. Try splitting it into weekly limits "
            "so the month stays predictable."
        )
    lines.append(
        f'For your question: "{message}" - set one category limit, review it every Sunday, '
        "and automate a small saving before spending begins."
    )
    return "\n\n".join(lines)


def create_finance_prompt(message, snapshot):
    return [
        {
            "role": "system",
            "content": (
                "You are AI Budgeting Assistant, a helpful personal finance coach. "
                "Give clear, beginner-friendly budgeting advice. "
                "Do not provide investment, tax, or legal advice."
            ),
        },
        {
            "role": "user",
            "content": json.dumps(
                {
                    "userQuestion": message,
                    "budgetGoal": snapshot["budgetGoal"],
                    "totals": snapshot["totals"],
                    "localExpenses": snapshot["expenses"],
                    "instruction": (
                        "Analyze spending data, mention strongest pattern, and suggest 3 specific actions. "
                        "Use INR currency."
                    ),
                },
                indent=2,
            ),
        },
    ]


def post_json(url, payload, headers):
    request = Request(url=url, data=json.dumps(payload).encode("utf-8"), headers=headers, method="POST")
    with urlopen(request, timeout=25) as response:
        return response.read().decode("utf-8"), response.status


def ai_reply_from_provider(message, snapshot):
    if AI_PROVIDER == "mock":
        return build_local_advice(message, snapshot["expenses"], snapshot["budgetGoal"]), "mock"

    prompt = create_finance_prompt(message, snapshot)

    if AI_PROVIDER == "gemini":
        if not GEMINI_API_KEY:
            return build_local_advice(message, snapshot["expenses"], snapshot["budgetGoal"]), "mock"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"
        payload = {
            "systemInstruction": {
                "parts": [
                    {
                        "text": "You are AI Budgeting Assistant. Give practical and concise budgeting advice.",
                    }
                ]
            },
            "generationConfig": {"temperature": 0.45},
            "contents": [{"role": "user", "parts": [{"text": prompt[1]["content"]}]}],
        }
        raw, _ = post_json(url, payload, {"Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY})
        parsed = json.loads(raw)
        parts = parsed.get("candidates", [{}])[0].get("content", {}).get("parts", [])
        text = "\n".join(part.get("text", "") for part in parts if part.get("text")).strip()
        return text or "I could not generate a response.", "gemini"

    is_openrouter = AI_PROVIDER == "openrouter"
    api_key = OPENROUTER_API_KEY if is_openrouter else OPENAI_API_KEY
    if not api_key:
        return build_local_advice(message, snapshot["expenses"], snapshot["budgetGoal"]), "mock"

    url = AI_BASE_URL if is_openrouter else "https://api.openai.com/v1/chat/completions"
    model = OPENROUTER_MODEL if is_openrouter else OPENAI_MODEL
    headers = {"Content-Type": "application/json", "Authorization": f"Bearer {api_key}"}
    if is_openrouter:
        headers["HTTP-Referer"] = "http://localhost:5173"
        headers["X-Title"] = "AI Budgeting Assistant"

    payload = {"model": model, "messages": prompt, "temperature": 0.45}
    raw, _ = post_json(url, payload, headers)
    parsed = json.loads(raw)
    text = parsed.get("choices", [{}])[0].get("message", {}).get("content", "")
    return text or "I could not generate a response.", AI_PROVIDER


class RequestHandler(BaseHTTPRequestHandler):
    def _origin(self):
        origin = self.headers.get("Origin", "")
        if origin in ALLOWED_ORIGINS:
            return origin
        return "http://localhost:5173"

    def _set_headers(self, status=200):
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", self._origin())
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()

    def _json_response(self, payload, status=200):
        self._set_headers(status)
        self.wfile.write(json.dumps(payload).encode("utf-8"))

    def _read_json(self):
        content_length = int(self.headers.get("Content-Length", "0"))
        if content_length <= 0:
            return {}
        raw = self.rfile.read(content_length).decode("utf-8")
        return json.loads(raw) if raw else {}

    def do_OPTIONS(self):
        self._set_headers(204)

    def do_GET(self):
        if self.path == "/api/health":
            self._json_response({"ok": True, "provider": AI_PROVIDER})
            return
        if self.path == "/api/budget":
            self._json_response(store.snapshot())
            return
        self._json_response({"error": "Not found."}, 404)

    def do_POST(self):
        try:
            if self.path == "/api/expenses":
                payload = self._read_json()
                if not str(payload.get("title", "")).strip() or _safe_number(payload.get("amount")) <= 0:
                    self._json_response({"error": "Valid title and amount are required."}, 400)
                    return
                self._json_response(store.add_expense(payload))
                return

            if self.path == "/api/reset-sample":
                self._json_response(store.reset_sample())
                return

            if self.path == "/api/chat":
                payload = self._read_json()
                message = str(payload.get("message", "")).strip()
                if not message:
                    self._json_response({"error": "Message is required."}, 400)
                    return
                snapshot = store.snapshot()
                reply, provider = ai_reply_from_provider(message, snapshot)
                self._json_response({"reply": reply, "provider": provider})
                return
        except (HTTPError, URLError) as error:
            self._json_response({"error": str(error)}, 502)
            return
        except Exception as error:
            self._json_response({"error": str(error)}, 500)
            return

        self._json_response({"error": "Not found."}, 404)

    def do_PUT(self):
        if self.path == "/api/budget-goal":
            try:
                payload = self._read_json()
                self._json_response(store.set_budget_goal(payload.get("budgetGoal", 0)))
            except Exception as error:
                self._json_response({"error": str(error)}, 500)
            return
        self._json_response({"error": "Not found."}, 404)

    def do_DELETE(self):
        if self.path.startswith("/api/expenses/"):
            expense_id = self.path.split("/api/expenses/", 1)[1]
            self._json_response(store.delete_expense(expense_id))
            return
        self._json_response({"error": "Not found."}, 404)

    def log_message(self, fmt, *args):
        return


def main():
    ensure_store()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), RequestHandler)
    print(f"AI Budgeting Assistant Python server running on http://localhost:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
