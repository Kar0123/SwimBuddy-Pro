import json
import os
from http.server import HTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import socketserver

class SwimDataHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed_path = urlparse(self.path)
        
        # Handle CORS
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        
        if parsed_path.path == '/swimming-data':
            try:
                # Load the cached data
                cache_file = 'swim_cache.json'
                if os.path.exists(cache_file):
                    with open(cache_file, 'r') as f:
                        cache_data = json.load(f)
                    
                    # Extract the swimming data
                    swimmer_data = list(cache_data.values())[0][0]  # Get the first swimmer's data
                    
                    response = {
                        "status": "success",
                        "data": swimmer_data,
                        "total_records": len(swimmer_data)
                    }
                    
                    self.wfile.write(json.dumps(response).encode())
                else:
                    error_response = {
                        "status": "error",
                        "message": "No cached data found"
                    }
                    self.wfile.write(json.dumps(error_response).encode())
                    
            except Exception as e:
                error_response = {
                    "status": "error",
                    "message": f"Server error: {str(e)}"
                }
                self.wfile.write(json.dumps(error_response).encode())
        else:
            # Default response for other paths
            response = {"status": "Static server running", "message": "Use /swimming-data endpoint"}
            self.wfile.write(json.dumps(response).encode())
    
    def do_OPTIONS(self):
        # Handle CORS preflight
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

if __name__ == "__main__":
    PORT = 8003
    
    # Change to the directory containing swim_cache.json
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)
    
    with socketserver.TCPServer(("", PORT), SwimDataHandler) as httpd:
        print(f"Static server serving at http://localhost:{PORT}")
        print(f"Swimming data available at http://localhost:{PORT}/swimming-data")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
