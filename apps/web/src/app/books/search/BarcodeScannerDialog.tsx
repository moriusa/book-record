"use client";

import type { IScannerControls } from "@zxing/browser";
import { useEffect, useRef, useState } from "react";
import {
  RiArrowRightLine,
  RiBarcodeLine,
  RiCameraOffLine,
} from "react-icons/ri";
import { SCAN_LIMIT, ScanDialog } from "./ScanDialog";

type Props = {
  onClose: () => void;
  onDetected: (isbn: string) => void;
  onComplete: () => void;
  scannedCount: number;
  latestIsbn?: string;
};

const getScannerErrorMessage = (error: unknown) => {
  if (error instanceof DOMException && error.name === "NotAllowedError") {
    return "カメラの利用が許可されていません。ブラウザの設定から許可してください。";
  }

  if (error instanceof DOMException && error.name === "NotFoundError") {
    return "利用できるカメラが見つかりません。";
  }

  return "カメラを開始できませんでした。ISBNを入力して検索してください。";
};

export const BarcodeScannerDialog = ({
  onClose,
  onDetected,
  onComplete,
  scannedCount,
  latestIsbn,
}: Props) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const scannedIsbnsRef = useRef(new Set<string>());
  const [isStarting, setIsStarting] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isDisposed = false;

    const startScanner = async () => {
      try {
        // Keep the dialog responsive while the decoder loads on first use.
        const [
          { BrowserMultiFormatOneDReader },
          { BarcodeFormat, DecodeHintType },
        ] = await Promise.all([import("@zxing/browser"), import("@zxing/library")]);
        const video = videoRef.current;
        if (!video || isDisposed) return;

        const hints = new Map();
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [
          BarcodeFormat.EAN_13,
          BarcodeFormat.EAN_8,
        ]);

        const reader = new BrowserMultiFormatOneDReader(hints, {
          delayBetweenScanAttempts: 150,
        });

        const controls = await reader.decodeFromConstraints(
          {
            audio: false,
            video: {
              facingMode: { ideal: "environment" },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          },
          video,
          (result) => {
            if (!result) {
              return;
            }

            const isbn = result.getText().replaceAll(/\D/g, "");

            if (
              isbn.length !== 13 ||
              (!isbn.startsWith("978") && !isbn.startsWith("979")) ||
              scannedIsbnsRef.current.has(isbn)
            ) {
              return;
            }

            scannedIsbnsRef.current.add(isbn);
            onDetected(isbn);
          },
        );

        if (isDisposed) {
          controls.stop();
          return;
        }

        controlsRef.current = controls;
      } catch (error) {
        if (!isDisposed) {
          setErrorMessage(getScannerErrorMessage(error));
        }
      } finally {
        if (!isDisposed) {
          setIsStarting(false);
        }
      }
    };

    void startScanner();

    return () => {
      isDisposed = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [onDetected]);

  const full = scannedCount >= SCAN_LIMIT;
  return (
    <ScanDialog
      title="バーコードで追加"
      closeLabel="スキャナーを閉じる"
      onClose={onClose}
    >
      <div className="scan-body">
        {errorMessage ? (
          <div className="scan-error" role="alert">
            <RiCameraOffLine aria-hidden="true" />
            <p>{errorMessage}</p>
          </div>
        ) : (
          <p className="scan-guide">
            裏表紙の<strong>978</strong> または <strong>979</strong>{" "}
            で始まるバーコードを枠に合わせてください。
          </p>
        )}
        <div className="scan-camera" hidden={!!errorMessage}>
          <video ref={videoRef} muted playsInline />
          {isStarting ? (
            <p role="status">
              <RiBarcodeLine aria-hidden="true" />
              カメラを起動しています…
            </p>
          ) : (
            <div className="scan-target" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
          )}
        </div>
        {(!errorMessage || scannedCount > 0) && (
          <div className="scan-progress" role="status" aria-atomic="true">
            <div className="scan-counter">
              読み取り済み
              <span>
                <strong>{scannedCount}</strong> / {SCAN_LIMIT} 冊
              </span>
            </div>
            <div className="scan-shelf" aria-hidden="true">
              {Array.from({ length: scannedCount }, (_, index) => (
                <i key={index} />
              ))}
            </div>
            <p>
              {full
                ? "30冊に達しました。登録へ進んでください。"
                : latestIsbn
                  ? `直前の読み取り　ISBN ${latestIsbn}`
                  : "続けて複数冊を読み取れます"}
            </p>
          </div>
        )}
        {errorMessage && !scannedCount ? (
          <button type="button" className="scan-primary" onClick={onClose}>
            検索画面に戻る
          </button>
        ) : (
          <button
            type="button"
            className="scan-primary"
            onClick={onComplete}
            disabled={!scannedCount}
          >
            {scannedCount > 0
              ? `${scannedCount}冊の登録へ進む`
              : "バーコードの読み取り待ち"}
            {scannedCount > 0 && <RiArrowRightLine aria-hidden="true" />}
          </button>
        )}
      </div>
    </ScanDialog>
  );
};
