// src/components/QRCodeDisplay.tsx
import React, { useEffect, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

interface QRCodeData {
    token: string; // QR payload string
    expiresAt: number; // epoch ms
}

const QRCodeDisplay: React.FC<{ classId: string }> = ({ classId }) => {
    const [qrData, setQrData] = useState<QRCodeData | null>(null);
    const [secondsLeft, setSecondsLeft] = useState<number>(0);

    // Fetch new QR code from backend
    const fetchQr = async () => {
        try {
            const res = await fetch(`/api/session/${classId}/qr`);
            if (!res.ok) {
                const errorText = await res.text().catch(() => 'Unknown error');
                throw new Error(`Failed to fetch QR: ${res.status} ${errorText}`);
            }
            const data = await res.json();
            setQrData(data);
            const now = Date.now();
            // Parse expiresAt - it's either a number (epoch ms) or ISO string
            const expiresAt = typeof data.expiresAt === 'string' 
                ? new Date(data.expiresAt).getTime() 
                : data.expiresAt;
            // Reset countdown with new expiration time
            const remaining = Math.max(0, Math.floor((expiresAt - now) / 1000));
            setSecondsLeft(remaining);
        } catch (err) {
            console.error('Error fetching QR code:', err);
            // Don't clear qrData on error to prevent flickering
            // The error will be logged but the UI will show "Loading QR code..."
        }
    };

    // Initial fetch and refresh every 5 seconds
    useEffect(() => {
        fetchQr();
        const interval = setInterval(fetchQr, 5_000);
        return () => clearInterval(interval);
    }, [classId]);

    // Countdown timer - resets when qrData changes
    useEffect(() => {
        if (!qrData) return;
        
        const timer = setInterval(() => {
            setSecondsLeft((prev) => {
                const newValue = Math.max(prev - 1, 0);
                return newValue;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [qrData]);

    return (
        <div className="flex flex-col items-center p-4 bg-white rounded-lg shadow-lg">
            <h2 className="text-xl font-semibold mb-2">Attendance QR Code</h2>
            {qrData ? (
                <>
                    <QRCodeCanvas value={qrData.token} size={256} level="H" />
                    <p className="mt-2 text-gray-600">
                        Refreshes in: <span className="font-mono">{secondsLeft}s</span>
                    </p>
                </>
            ) : (
                <p className="text-gray-500">Loading QR code…</p>
            )}
        </div>
    );
};

export default QRCodeDisplay;
