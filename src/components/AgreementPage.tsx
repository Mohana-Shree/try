import React, { useState, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
import SignatureCanvas from 'react-signature-canvas';
import { PDFDocument, rgb } from 'pdf-lib';
import { FileText, Download, RotateCcw, CheckSquare, ArrowLeft, Check, Eye } from 'lucide-react';

interface SignedDocument {
  id: string;
  originalPdfId: string;
  originalPdfName: string;
  signedBlob: Blob;
  signatureDataUrl: string;
  signedAt: string;
  signerInfo?: {
    name?: string;
    email?: string;
  };
}

const AgreementPage: React.FC = () => {
  // const navigate = useNavigate();
  const sigCanvas = useRef<SignatureCanvas | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [signedPdfBlob, setSignedPdfBlob] = useState<Blob | null>(null);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string>('');
  const [signedDate, setSignedDate] = useState<string>('');
  const [signerName, setSignerName] = useState<string>('');
  const [signerEmail, setSignerEmail] = useState<string>('');

  const handleSignatureChange = () => {
    if (sigCanvas.current) {
      const isEmpty = sigCanvas.current.isEmpty();
      setHasSignature(!isEmpty);
      if (!isEmpty) {
        setSignatureDataUrl(sigCanvas.current.toDataURL('image/png'));
      }
    }
  };

  const clearSignature = () => {
    if (sigCanvas.current) {
      sigCanvas.current.clear();
      setHasSignature(false);
      setSignatureDataUrl('');
    }
  };

  const sendSignedDocumentToAdmin = (signedDocument: SignedDocument) => {
    const existingSigned = JSON.parse(localStorage.getItem('adminSignedDocuments') || '[]');
    const updatedSigned = [...existingSigned, {
      id: signedDocument.id,
      originalPdfId: signedDocument.originalPdfId,
      originalPdfName: signedDocument.originalPdfName,
      signedAt: signedDocument.signedAt,
      signatureDataUrl: signedDocument.signatureDataUrl,
      signerInfo: signedDocument.signerInfo,
    }];
    localStorage.setItem('adminSignedDocuments', JSON.stringify(updatedSigned));

    const reader = new FileReader();
    reader.onload = () => {
      localStorage.setItem(`signedBlob_${signedDocument.id}`, reader.result as string);
    };
    reader.readAsDataURL(signedDocument.signedBlob);

    const event = new CustomEvent('documentSigned', {
      detail: signedDocument
    });
    window.dispatchEvent(event);
  };

  const handleSubmit = async () => {
    if (!agreed || !hasSignature) {
      alert('⚠️ Please check the agreement box and provide your signature.');
      return;
    }

    setIsGenerating(true);

    try {
      const activePdfData = localStorage.getItem('activePdfData');
      const activePdfName = localStorage.getItem('activePdfName') || 'terms.pdf';
      const activePdfId = localStorage.getItem('activePdfId') || 'default';

      let pdfDoc: PDFDocument;

      if (activePdfData) {
        const response = await fetch(activePdfData);
        const existingPdfBytes = await response.arrayBuffer();
        pdfDoc = await PDFDocument.load(existingPdfBytes);
      } else {
        const existingPdfBytes = await fetch('/terms.pdf').then(res => res.arrayBuffer());
        pdfDoc = await PDFDocument.load(existingPdfBytes);
      }
      
      const signatureDataUrl = sigCanvas.current?.toDataURL('image/png');
      if (!signatureDataUrl) {
        throw new Error('Failed to capture signature');
      }
      
      const signatureBytes = await fetch(signatureDataUrl).then(res => res.arrayBuffer());
      const signatureImage = await pdfDoc.embedPng(signatureBytes);
      
      const pages = pdfDoc.getPages();
      const lastPage = pages[pages.length - 1];
      const { width, height } = lastPage.getSize();
      
      const signatureWidth = 200;
      const signatureHeight = 80;
      const marginFromRight = 70;
      const marginFromBottom = 160;
      
      const signatureX = width - signatureWidth - marginFromRight;
      const signatureY = marginFromBottom;
      
      lastPage.drawImage(signatureImage, {
        x: signatureX,
        y: signatureY,
        width: signatureWidth,
        height: signatureHeight,
      });
      
      const today = new Date().toLocaleDateString();
      setSignedDate(today);
      
      lastPage.drawText(`Date: ${today}`, {
        x: signatureX,
        y: signatureY + signatureHeight + 10,
        size: 12,
        color: rgb(0, 0, 0),
      });

      if (signerName.trim()) {
        lastPage.drawText(`Signed by: ${signerName}`, {
          x: signatureX,
          y: signatureY - 20,
          size: 10,
          color: rgb(0, 0, 0),
        });
      }
      
      const pdfBytes = await pdfDoc.save();
      
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      setSignedPdfBlob(blob);
      
      const signedDocument: SignedDocument = {
        id: `signed_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        originalPdfId: activePdfId,
        originalPdfName: activePdfName,
        signedBlob: blob,
        signatureDataUrl: signatureDataUrl,
        signedAt: new Date().toISOString(),
        signerInfo: {
          name: signerName.trim() || undefined,
          email: signerEmail.trim() || undefined,
        }
      };

      sendSignedDocumentToAdmin(signedDocument);
      setIsCompleted(true);
      alert('✅ Terms and Conditions signed successfully! Document has been recorded in the admin dashboard. Please review the preview below and click "Download Agreement" when ready.');
      
    } catch (error) {
      console.error('Error generating signed PDF:', error);
      alert('❌ Failed to generate signed PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (signedPdfBlob) {
      const url = URL.createObjectURL(signedPdfBlob);
      const link = document.createElement('a');
      link.href = url;
      const activePdfName = localStorage.getItem('activePdfName') || 'terms.pdf';
      const baseName = activePdfName.replace('.pdf', '');
      link.download = `signed_${baseName}_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const getActivePdfInfo = () => {
    const activePdfName = localStorage.getItem('activePdfName');
    const activePdfData = localStorage.getItem('activePdfData');
    
    return {
      name: activePdfName || 'Default Terms and Conditions',
      hasCustomPdf: !!activePdfData,
      displayPath: activePdfData || '/terms.pdf'
    };
  };

  const pdfInfo = getActivePdfInfo();

  // subtle space background using radial gradients for 'stars'
  const spaceBackground: React.CSSProperties = {
    backgroundImage: `radial-gradient(circle at 15% 10%, rgba(255,255,255,0.06) 0, transparent 2px), radial-gradient(circle at 60% 30%, rgba(255,255,255,0.04) 0, transparent 1px), linear-gradient(180deg,#000000 0%, #070707 100%)`,
    backgroundSize: 'cover',
  };

  if (isCompleted) {
    return (
      <div className="min-h-screen py-8 px-4 text-black" style={spaceBackground}>
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => window.history.back()}
              className="flex items-center text-red-400 hover:text-red-200 transition-colors duration-200 mb-4"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Client Selection
            </button>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="bg-white rounded-full p-3 mr-4">
                  <Check className="h-10 w-10 text-red-600" />
                </div>
                <h1 className="text-3xl font-bold text-white">
                  Agreement Signed Successfully!
                </h1>
              </div>
              <p className="text-lg text-gray-300">Review your signed document below</p>
              <div className="mt-4 p-3 bg-red-900/40 rounded-lg border border-red-800">
                <p className="text-sm text-red-200">
                  📋 <strong>Document recorded in admin dashboard</strong> - Your signed agreement is now available for administrative review.
                </p>
              </div>
            </div>
          </div>

          {/* Completion Status */}
          <div className="bg-white/95 border border-red-100 rounded-xl p-6 mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-red-50 rounded-full p-2 mr-3">
                <Check className="h-6 w-6 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-red-800">Document Status: Completed</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Agreement Status</p>
                <p className="font-semibold text-red-700">✅ Agreed</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Signature Status</p>
                <p className="font-semibold text-red-700">✅ Signed</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Date Signed</p>
                <p className="font-semibold text-red-700">{signedDate}</p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Admin Status</p>
                <p className="font-semibold text-red-700">✅ Recorded</p>
              </div>
            </div>
          </div>

          {/* Signer Information */}
          {(signerName || signerEmail) && (
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Signer Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {signerName && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-medium text-gray-900">{signerName}</p>
                  </div>
                )}
                {signerEmail && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium text-gray-900">{signerEmail}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Signature Preview */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <Eye className="h-6 w-6 mr-2 text-red-600" />
              Signature Preview
            </h2>
            <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
              {signatureDataUrl && (
                <img 
                  src={signatureDataUrl} 
                  alt="Your signature" 
                  className="max-w-md h-24 border rounded bg-white mx-auto"
                />
              )}
              <p className="text-center text-sm text-gray-600 mt-2">
                Your digital signature as it appears on the document
              </p>
            </div>
          </div>

          {/* PDF Preview */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <FileText className="h-6 w-6 mr-2 text-red-600" />
              Signed Document Preview
            </h2>
            
            <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50 min-h-96">
              {signedPdfBlob && (
                <iframe
                  src={URL.createObjectURL(signedPdfBlob)}
                  className="w-full h-96 rounded-lg"
                  title="Signed Terms and Conditions"
                />
              )}
              <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-100">
                <p className="text-sm text-red-800">
                  📄 <strong>Document:</strong> Signed {pdfInfo.name}
                </p>
                <p className="text-sm text-red-600 mt-1">
                  This is your final signed document. The signature appears on the bottom right of the last page.
                </p>
              </div>
            </div>
          </div>

          {/* Download Button */}
          <div className="text-center">
            <button
              onClick={handleDownload}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-4 px-8 rounded-xl font-semibold text-lg flex items-center justify-center space-x-3 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 mx-auto"
            >
              <Download className="h-5 w-5" />
              <span>Download Signed Agreement</span>
            </button>
          </div>

          {/* Footer */}
          <div className="text-center text-gray-300 mt-8">
            <p className="text-sm">
              Thank you for completing the agreement process. You can download your signed document anytime.
            </p>
            <p className="text-xs mt-2">
              Document has been recorded in the administrative system and cannot be modified after signing for security purposes.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4" style={spaceBackground}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => window.history.back()}
            className="flex items-center text-red-400 hover:text-red-200 transition-colors duration-200 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Client Selection
          </button>
          
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <FileText className="h-10 w-10 text-red-500 mr-3" />
              <h1 className="text-3xl font-bold text-white">
                Thank you for choosing Rhodnet AI
              </h1>
            </div>
            <p className="text-lg text-gray-300">Here are the Terms and Conditions</p>
            {!pdfInfo.hasCustomPdf && (
              <div className="mt-4 p-3 bg-white/6 rounded-lg border border-red-800">
                <p className="text-sm text-red-200">
                  ⚠️ Using default agreement document. Admin can upload custom documents via the admin dashboard.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* PDF Display */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <FileText className="h-6 w-6 mr-2 text-red-600" />
            Terms and Conditions Document
          </h2>
          
          <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50 min-h-96">
            <iframe
              src={pdfInfo.displayPath}
              className="w-full h-96 rounded-lg"
              title="Terms and Conditions"
            />
            <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-100">
              <p className="text-sm text-red-800">
                📄 <strong>Document:</strong> {pdfInfo.name}
              </p>
              <p className="text-sm text-red-600 mt-1">
                Please review the complete document above before signing.
              </p>
            </div>
          </div>
        </div>

        {/* Signer Information */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Signer Information (Optional)</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-400 focus:border-transparent transition-all duration-200"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={signerEmail}
                onChange={(e) => setSignerEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-400 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              💡 <strong>Optional:</strong> Providing your information helps with record keeping and administrative purposes.
            </p>
          </div>
        </div>

        {/* Agreement Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Agreement & Signature</h2>
          
          {/* Checkbox */}
          <div className="mb-6">
            <label className="flex items-center space-x-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-6 h-6 rounded-lg border-2 transition-all duration-200 ${
                  agreed 
                    ? 'bg-red-600 border-red-600' 
                    : 'border-gray-300 group-hover:border-red-400'
                }`}>
                  {agreed && (
                    <CheckSquare className="h-6 w-6 text-white" />
                  )}
                </div>
              </div>
              <span className="text-lg text-gray-700 group-hover:text-gray-900 transition-colors duration-200">
                I agree to the Terms and Conditions
              </span>
            </label>
          </div>

          {/* Signature Pad */}
          <div className="mb-6">
            <label className="block text-lg font-medium text-gray-700 mb-3">
              Digital Signature *
            </label>
            <div className="border-2 border-gray-300 rounded-lg p-4 bg-gray-50">
              <SignatureCanvas
                ref={sigCanvas}
                penColor="#b91c1c"
                canvasProps={{
                  width: 600,
                  height: 200,
                  className: 'signature-canvas bg-white rounded border w-full'
                }}
                onEnd={handleSignatureChange}
              />
              <div className="flex justify-between items-center mt-3">
                <p className="text-sm text-gray-500">
                  {hasSignature ? '✅ Signature captured (will appear on bottom right of last page)' : 'Please sign above (signature will be placed on bottom right of last page)'}
                </p>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="flex items-center px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-red-50 rounded-lg transition-all duration-200"
                >
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Clear
                </button>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={!agreed || !hasSignature || isGenerating}
            className={`w-full py-4 px-6 rounded-xl font-semibold text-lg flex items-center justify-center space-x-3 transition-all duration-300 ${
              agreed && hasSignature && !isGenerating
                ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isGenerating ? (
              <>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                <span>Generating Signed Document...</span>
              </>
            ) : (
              <>
                <FileText className="h-5 w-5 text-white" />
                <span>Sign Agreement & Preview</span>
              </>
            )}
          </button>
        </div>

        {/* Footer */}
        <div className="text-center text-gray-300">
          <p className="text-sm">
            After signing, you'll see a preview of your signed document before downloading.
          </p>
          <p className="text-xs mt-2">
            Your signed agreement will be automatically recorded in the administrative system.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AgreementPage;
