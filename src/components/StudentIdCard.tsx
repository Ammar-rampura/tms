import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, QrCode, ShieldCheck, Printer, Download } from 'lucide-react'
import QRCode from 'qrcode'
import { toPng } from 'html-to-image'
import type { Student } from '@/types'
import { toast } from 'sonner'

interface StudentIdCardProps {
  student: Student
  className?: string
  showActions?: boolean
}

export function StudentIdCard({ student, className = '', showActions = true }: StudentIdCardProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('')
  const [downloading, setDownloading] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scanPayload = JSON.stringify({
      prefix: 'TMS_ATTENDANCE',
      userType: 'student',
      userId: student.id,
      its: student.its,
      name: student.name,
      program: student.program,
    })

    QRCode.toDataURL(scanPayload, {
      margin: 1,
      width: 320,
      color: {
        dark: '#0F2922',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrCodeUrl(url))
      .catch((err) => console.error('Failed to generate QR code', err))
  }, [student])

  async function handleDownloadImage() {
    if (!cardRef.current) return
    setDownloading(true)
    try {
      if (document.fonts) {
        await document.fonts.ready
      }

      const dataUrl = await toPng(cardRef.current, {
        quality: 1.0,
        pixelRatio: 3,
        cacheBust: true,
      })

      const link = document.createElement('a')
      link.download = `Student_ID_${student.id}_${student.name.replace(/\s+/g, '_')}.png`
      link.href = dataUrl
      link.click()
      toast.success('Student ID Card downloaded successfully')
    } catch (err) {
      console.error('Download error:', err)
      toast.error('Failed to download ID Card image')
    } finally {
      setDownloading(false)
    }
  }

  function handlePrint() {
    if (!cardRef.current) return

    const printWindow = window.open('', '_blank', 'width=560,height=800')
    if (!printWindow) {
      window.print()
      return
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Student ID Badge - ${student.name}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@600;700&display=swap');
            @page { size: auto; margin: 10mm; }
            * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; background: #FFFFFF; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; }
            .card { width: 340px; border-radius: 24px; overflow: hidden; background: linear-gradient(180deg, #173832 0%, #102622 100%); color: #FFFFFF; border: 2px solid #D6B355; box-shadow: 0 20px 40px rgba(0,0,0,0.18); position: relative; }
            .header { padding: 18px 20px 14px 20px; background: linear-gradient(180deg, rgba(214,179,85,0.2) 0%, rgba(214,179,85,0) 100%); display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(214,179,85,0.3); }
            .inst-name { font-family: 'Cinzel', serif; font-size: 13px; font-weight: 700; letter-spacing: 1.5px; color: #F5E8C7; }
            .inst-sub { font-size: 8px; text-transform: uppercase; letter-spacing: 1.5px; color: #A6C9C0; margin-top: 2px; }
            .badge-prog { background: linear-gradient(135deg, #D6B355, #C29B3E); color: #173832; font-size: 10px; font-weight: 800; padding: 4px 10px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.5px; }
            .body { padding: 18px 20px; }
            .avatar-row { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
            .avatar { width: 68px; height: 68px; border-radius: 20px; background: linear-gradient(135deg, #D6B355 0%, #B08D3E 100%); color: #173832; display: flex; align-items: center; justify-content: center; font-family: 'Cinzel', serif; font-size: 30px; font-weight: 800; border: 2px solid #FFF; flex-shrink: 0; box-shadow: 0 6px 14px rgba(0,0,0,0.25); }
            .student-name { font-size: 19px; font-weight: 700; color: #FFFFFF; line-height: 1.25; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; background: rgba(0,0,0,0.25); padding: 12px 14px; border-radius: 16px; border: 1px solid rgba(214,179,85,0.25); margin-bottom: 16px; }
            .info-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.8px; color: #A6C9C0; font-weight: 600; margin-bottom: 2px; }
            .info-val { font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 700; color: #F5E8C7; }
            .qr-center-box { background: #FFFFFF; padding: 10px; border-radius: 18px; border: 2px solid #D6B355; box-shadow: 0 8px 20px rgba(0,0,0,0.25); display: flex; flex-direction: column; align-items: center; justify-content: center; margin-bottom: 14px; }
            .qr-center-box img { width: 140px; height: 140px; display: block; border-radius: 10px; }
            .qr-caption { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #173832; margin-top: 6px; }
            .footer-info { text-align: center; font-size: 11px; font-weight: 600; color: #D1E5E0; border-top: 1px solid rgba(214,179,85,0.2); padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <div>
                <div class="inst-name">TAHFEEZ-UL-QURAN</div>
                <div class="inst-sub">Official Student Identity Card</div>
              </div>
              <div class="badge-prog">${student.program}</div>
            </div>
            <div class="body">
              <div class="avatar-row">
                <div class="avatar">${student.name.charAt(0).toUpperCase()}</div>
                <div>
                  <div class="student-name">${student.name}</div>
                </div>
              </div>

              <div class="info-grid">
                <div>
                  <div class="info-label">Student ID</div>
                  <div class="info-val">${student.id}</div>
                </div>
                <div>
                  <div class="info-label">ITS Number</div>
                  <div class="info-val">${student.its}</div>
                </div>
              </div>

              <div class="qr-center-box">
                <img src="${qrCodeUrl}" alt="QR Code" />
              </div>

              <div class="footer-info">
                Phone: ${student.mobile || '—'}
              </div>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 250);
            };
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* Student Badge: Deep Pine Forest Green Theme */}
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25 }}
        style={{ width: '340px', maxWidth: '340px' }}
        className="relative overflow-hidden rounded-[26px] border border-brass-400/60 bg-[#122A24] text-white shadow-xl p-0.5"
      >
        {/* Lanyard Slot Notch */}
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="h-1.5 w-12 rounded-full bg-brass-400/25 border border-brass-400/35" />
        </div>

        {/* Header Ribbon */}
        <div className="px-5 pt-2 pb-3 flex items-center justify-between border-b border-brass-400/25">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brass-400 to-brass-600 text-[#14332D] font-bold shadow-md">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-xs font-bold tracking-widest text-[#F5E8C7]">
                TAHFEEZ-UL-QURAN
              </h3>
              <p className="text-[8px] uppercase tracking-widest text-[#A6C9C0] font-semibold">
                Official Student Identity Card
              </p>
            </div>
          </div>

          <span className="rounded-full bg-gradient-to-r from-brass-400 to-brass-500 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#14332D] shadow-sm">
            {student.program}
          </span>
        </div>

        {/* Card Body */}
        <div className="p-5 space-y-3.5">
          {/* Profile Row: Avatar & Name */}
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-brass-300 bg-gradient-to-br from-brass-400 via-brass-500 to-brass-600 font-serif text-2xl font-extrabold text-[#14332D] shadow-lg">
                {student.name.charAt(0).toUpperCase()}
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <h4 className="font-serif text-xl font-bold text-white tracking-wide leading-tight break-words">
                {student.name}
              </h4>
            </div>
          </div>

          {/* Details Dual Box */}
          <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-brass-400/30 bg-black/25 p-3 backdrop-blur-xs">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#A6C9C0] block">
                Student ID
              </span>
              <p className="font-mono text-xs font-extrabold text-white mt-0.5">
                {student.id}
              </p>
            </div>
            <div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-[#A6C9C0] block">
                ITS Number
              </span>
              <p className="font-mono text-xs font-extrabold text-brass-300 mt-0.5">
                {student.its}
              </p>
            </div>
          </div>

          {/* Prominent Large QR Code Container */}
          <div className="rounded-2xl border-2 border-brass-400/80 bg-white p-4 shadow-xl flex items-center justify-center">
            {qrCodeUrl ? (
              <img
                src={qrCodeUrl}
                alt="QR Code"
                className="w-38 h-38 rounded-xl object-contain"
                style={{ width: '152px', height: '152px' }}
              />
            ) : (
              <div className="flex h-38 w-38 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                <QrCode className="h-10 w-10" />
              </div>
            )}
          </div>

          {/* Footer Bar: Phone Number */}
          <div className="pt-2 text-center border-t border-brass-400/20">
            <p className="text-[11px] font-medium text-[#D1E5E0]">
              Phone: <span className="font-mono font-semibold">{student.mobile || '—'}</span>
            </p>
          </div>
        </div>
      </motion.div>

      {/* Action Buttons: Print & Download PNG */}
      {showActions && (
        <div className="mt-4 flex items-center gap-2.5 print:hidden">
          <button
            onClick={handleDownloadImage}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brass-400/60 bg-white px-4 py-2 text-xs font-bold text-[#14332D] shadow-sm hover:bg-brass-50 dark:border-brass-400/40 dark:bg-primary-800 dark:text-brass-300 dark:hover:bg-primary-750 transition-all active:scale-95"
          >
            <Download className="h-3.5 w-3.5 text-brass-600 dark:text-brass-400" />
            {downloading ? 'Exporting...' : 'Download ID'}
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl border border-primary-900/15 bg-white px-4 py-2 text-xs font-bold text-ink shadow-sm hover:bg-primary-900/5 dark:border-primary-100/15 dark:bg-primary-800 dark:text-primary-50 dark:hover:bg-primary-750 transition-all active:scale-95"
          >
            <Printer className="h-3.5 w-3.5 text-primary-600 dark:text-brass-400" />
            Print ID
          </button>
        </div>
      )}
    </div>
  )
}
