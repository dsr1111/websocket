const WebSocket = require('ws');

// 환경변수에서 포트 가져오기 (배포 시 사용)
const PORT = process.env.PORT || 3003;

// WebSocket 서버 생성
const wss = new WebSocket.Server({ port: PORT });

console.log(`WebSocket 서버가 포트 ${PORT}에서 실행 중입니다...`);

// 연결된 클라이언트들을 저장
const clients = new Set();

// 클라이언트 연결 시
wss.on('connection', (ws) => {
  console.log('새로운 클라이언트 연결됨');
  clients.add(ws);

  // 클라이언트로부터 메시지 수신
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      console.log('클라이언트로부터 메시지 수신:', data);
      
      // 모든 연결된 클라이언트에게 메시지 브로드캐스트
      clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(data));
        }
      });
    } catch (error) {
      console.error('메시지 파싱 오류:', error);
    }
  });

  // 클라이언트 연결 해제 시
  ws.on('close', () => {
    console.log('클라이언트 연결 해제됨');
    clients.delete(ws);
  });

  // 연결 오류 시
  ws.on('error', (error) => {
    console.error('WebSocket 오류:', error);
    clients.delete(ws);
  });
});

// 서버 시작 확인
wss.on('listening', () => {
  console.log(`WebSocket 서버가 성공적으로 시작되었습니다. (포트: ${PORT})`);
  console.log('클라이언트 연결 대기 중...');
});

// 서버 오류 처리
wss.on('error', (error) => {
  console.error('WebSocket 서버 오류:', error);
});

// 프로세스 종료 시 정리
process.on('SIGINT', () => {
  console.log('WebSocket 서버를 종료합니다...');
  wss.close();
  process.exit(0);
});

// Render.com에서 요구하는 health check
if (process.env.NODE_ENV === 'production') {
  const http = require('http');
  const server = http.createServer((req, res) => {
    res.writeHead(200);
    res.end('WebSocket Server Running');
  });
  server.listen(process.env.PORT || 3000);
}
