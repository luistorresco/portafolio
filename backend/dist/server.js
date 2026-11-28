import 'dotenv/config';
import app from './app.js';
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;
const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`=========================================`);
    console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
    console.log(`📡 Listening on http://0.0.0.0:${PORT}`);
    console.log(`=========================================`);
});
// Handle graceful shutdown
const gracefulShutdown = (signal) => {
    console.log(`Received ${signal}. Shutting down server gracefully...`);
    server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
    });
};
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
