"""Small repeatable localhost smoke benchmark. Run against a fresh default API on 8197."""
from http.client import HTTPConnection
from json import dumps, loads
from statistics import median
from time import perf_counter


def benchmark(connection, label, count, target, expected, **filters):
    invoices = [{"id": f"I{i}", "amount": "1.00"} for i in range(count)]
    body = dumps(dict(invoices=invoices, target=target, **filters))
    durations = []
    for _ in range(10):
        start = perf_counter()
        connection.request("POST", "/api/combinations", body, {"Content-Type": "application/json"})
        response = connection.getresponse()
        data = response.read()
        durations.append((perf_counter() - start) * 1000)
        result = loads(data)
        if expected is None:
            valid = response.status == 400 and "Search incomplete" in result.get("message", "")
        else:
            valid = response.status == 200 and result.get("combinationCount") == expected
        if not valid:
            raise RuntimeError(f"{label}: HTTP {response.status}, {data[:160]!r}")
    samples = durations[2:]
    print(f"{label}: median {median(samples):.2f} ms, max {max(samples):.2f} ms, {len(data)} bytes")


if __name__ == "__main__":
    client = HTTPConnection("127.0.0.1", 8197, timeout=15)
    try:
        benchmark(client, "Above total", 80, "81", 0)
        benchmark(client, "All invoice pairs", 80, "2", 3160)
        benchmark(client, "Required ID", 80, "2", 79, requiredInvoiceIds=["I0"])
        benchmark(client, "Work limit", 32, "16.50", None)
    finally:
        client.close()
