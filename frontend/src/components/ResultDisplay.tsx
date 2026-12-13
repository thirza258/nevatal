import React, { useEffect, useState } from 'react';
import MarkdownContent from './MarkdownContent';
import type { OutputFormat } from '../interface';
import { describeFormat } from '../utils/formats';
import { useTranslation } from 'react-i18next';

interface ResultDisplayProps {
  resultText: string;
  isLoading: boolean;
  placeholderText?: string;
  title?: string;
  /** Base name for the download; omit to hide the download button. */
  downloadName?: string;
  loadingLabel?: string;
  /**
   * What shape the answer is in. It decides the file extension a download
   * gets and whether the text is rendered as Markdown or shown verbatim —
   * JSON reflowed as prose would be unusable.
   */
  format?: OutputFormat;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({
  resultText,
  isLoading,
  placeholderText,
  title,
  downloadName,
  loadingLabel,
  format = 'markdown',
}) => {
  const { t } = useTranslation('common');
  const descriptor = describeFormat(format);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
    } catch {
      // Clipboard access can be denied (insecure origin, permissions).
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([resultText], { type: descriptor.mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${downloadName || 'result'}.${descriptor.extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasResult = Boolean(resultText) && !isLoading;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col min-h-[20rem]">
      <div className="flex justify-between items-center px-4 py-2.5 border-b border-gray-200">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          {title ?? t('result')}
        </h2>
        <div className="flex items-center gap-2">
          {downloadName && (
            <button
              type="button"
              onClick={handleDownload}
              className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 disabled:opacity-50"
              disabled={!hasResult}
            >
              {t('download')} .{descriptor.extension}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="px-2 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-md text-gray-700 disabled:opacity-50 w-16"
            disabled={!hasResult}
          >
            {copied ? t('copied') : t('copy')}
          </button>
        </div>
      </div>

      <div className="flex-grow p-4 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full py-10 gap-3 text-gray-500">
            <span className="h-6 w-6 rounded-full border-2 border-gray-300 border-t-blue-600 animate-spin" />
            <p className="text-sm">{loadingLabel ?? t('generating')}</p>
          </div>
        ) : resultText ? (
          descriptor.rendered ? (
            <MarkdownContent text={resultText} />
          ) : (
            <pre className="text-xs text-gray-800 font-mono whitespace-pre-wrap break-words">
              {resultText}
            </pre>
          )
        ) : (
          <p className="text-gray-400 text-sm">{placeholderText ?? t('placeholder')}</p>
        )}
      </div>
    </div>
  );
};

export default ResultDisplay;
