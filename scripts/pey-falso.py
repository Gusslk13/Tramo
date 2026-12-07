"""
Pey falso para pruebas locales: no mueve dinero ni sale a internet.
  python -I scripts/pey-falso.py            (escucha en 127.0.0.1:4010)
  POST /_pagar/<id>   marca como pagado un QR (por su ID) o una transacción
Los IDs de QR y de transacción son distintos, como en el Pey real.
"""
import json, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

pagados, n = set(), [0]


class H(BaseHTTPRequestHandler):
    def r(self, code, body):
        b = json.dumps(body).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_POST(self):
        json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}')
        if self.path.startswith('/_pagar/'):
            pagados.add(self.path.split('/')[-1])
            return self.r(200, {'ok': 1})
        n[0] += 1
        k = f'{int(time.time())}{n[0]}'
        if self.path == '/codi/pn':
            return self.r(200, {'transactionId': f'01TXPN{k}', 'codiId': f'CODIPRUEBA{k}'})
        return self.r(200, {'id': f'qrprueba{k}', 'qrString': 'prueba-codi-' + k})

    def do_GET(self):
        partes = self.path.strip('/').split('/')
        i = partes[-1]
        t = {'id': i, 'status': 'PAID' if i in pagados else 'PENDING', 'amount': 0.01, 'paymentMethod': 'CODI',
             'dateCreated': int(time.time()), 'datePaid': int(time.time()), 'metadata': {'clabe': '000000000000000000'}}
        if partes[:3] == ['transaction', 'codi', 'qr']:
            # Como el real: el QR devuelve sus transacciones, con un ID propio (distinto al del QR).
            return self.r(200, {'items': [dict(t, id='01TXQR' + i)] if i in pagados else [], 'nextToken': None})
        return self.r(200, t)

    def log_message(self, *a):
        pass


ThreadingHTTPServer(('127.0.0.1', 4010), H).serve_forever()
