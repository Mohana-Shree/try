import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Download, Trash2, Eye, Users, Calendar, CheckCircle, AlertCircle, ArrowLeft, Plus, Search, X, ZoomIn, ZoomOut } from 'lucide-react';

interface UploadedPDF {
  id: string;
  name: string;
  file: File;
  uploadedAt: string;
  isActive: boolean;
}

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

interface PDFViewerModalProps {
  document: SignedDocument;
  onClose: () => void;
}

const PDFViewerModal: React.FC<PDFViewerModalProps> = ({ document, onClose }) => {
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    const loadPdfBlob = async () => {
      try {
        // Try to get the blob from the document first
        if (document.signedBlob) {
          const url = URL.createObjectURL(document.signedBlob);
          setPdfUrl(url);
          setIsLoading(false);
          return;
        }

        // Fallback: try to load from localStorage
        const blobData = localStorage.getItem(`signedBlob_${document.id}`);
        if (blobData) {
          const response = await fetch(blobData);
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          setPdfUrl(url);
        } else {
          console.warn('PDF blob not found for document:', document.id);
        }
      } catch (error) {
        console.error('Error loading PDF blob:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPdfBlob();

    // Cleanup function to revoke object URL
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [document]);

  const handleDownload = () => {
    if (document.signedBlob) {
      const url = URL.createObjectURL(document.signedBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `signed_${document.originalPdfName.replace('.pdf', '')}_${new Date(document.signedAt).toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      // Try fallback method
      const blobData = localStorage.getItem(`signedBlob_${document.id}`);
      if (blobData) {
        const link = document.createElement('a');
        link.href = blobData;
        link.download = `signed_${document.originalPdfName.replace('.pdf', '')}_${new Date(document.signedAt).toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-6xl w-full h-5/6 flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <FileText className="h-6 w-6 text-blue-600 mr-3" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {document.originalPdfName}
              </h2>
              <p className="text-sm text-gray-500">
                Signed on {new Date(document.signedAt).toLocaleString()}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Zoom Controls */}
            <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setZoom(Math.max(50, zoom - 25))}
                className="p-1 hover:bg-gray-200 rounded"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="text-sm font-medium px-2">{zoom}%</span>
              <button
                onClick={() => setZoom(Math.min(200, zoom + 25))}
                className="p-1 hover:bg-gray-200 rounded"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
            
            {/* Download Button */}
            <button
              onClick={handleDownload}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center"
            >
              <Download className="h-4 w-4 mr-1" />
              Download
            </button>
            
            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              title="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Document Info */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              {document.signerInfo?.name && (
                <div className="flex items-center">
                  <span className="text-sm text-gray-600">Signer:</span>
                  <span className="text-sm font-medium text-gray-900 ml-1">
                    {document.signerInfo.name}
                  </span>
                </div>
              )}
              
              {document.signerInfo?.email && (
                <div className="flex items-center">
                  <span className="text-sm text-gray-600">Email:</span>
                  <span className="text-sm font-medium text-gray-900 ml-1">
                    {document.signerInfo.email}
                  </span>
                </div>
              )}
            </div>
            
            {/* Signature Preview */}
            {document.signatureDataUrl && (
              <div className="flex items-center">
                <span className="text-sm text-gray-600 mr-2">Signature:</span>
                <img 
                  src={document.signatureDataUrl} 
                  alt="Digital Signature" 
                  className="h-8 w-16 border rounded object-contain bg-white"
                />
              </div>
            )}
          </div>
        </div>

        {/* PDF Viewer */}
        <div className="flex-1 p-6 bg-gray-50">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center">
                <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
                <p className="text-gray-600">Loading signed document...</p>
              </div>
            </div>
          ) : pdfUrl ? (
            <div className="h-full border-2 border-gray-200 rounded-lg bg-white overflow-hidden">
              <iframe
                src={`${pdfUrl}#zoom=${zoom}`}
                className="w-full h-full"
                title={`Signed ${document.originalPdfName}`}
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top left' }}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">Unable to load signed document</p>
                <p className="text-gray-500 text-sm mt-2">
                  The document may have been signed in a previous session and the file data is not available.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminPage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedPDFs, setUploadedPDFs] = useState<UploadedPDF[]>([]);
  const [signedDocuments, setSignedDocuments] = useState<SignedDocument[]>([]);
  const [selectedPdf, setSelectedPdf] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'pdfs' | 'signed'>('pdfs');
  const [viewingDocument, setViewingDocument] = useState<SignedDocument | null>(null);

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedPDFs = localStorage.getItem('adminUploadedPDFs');
    const savedSigned = localStorage.getItem('adminSignedDocuments');
    
    if (savedPDFs) {
      try {
        // Note: Files can't be fully restored from localStorage, so we'll show metadata only
        const pdfData = JSON.parse(savedPDFs);
        setUploadedPDFs(pdfData.map((pdf: any) => ({ ...pdf, file: null })));
      } catch (error) {
        console.error('Error loading saved PDFs:', error);
      }
    }
    
    if (savedSigned) {
      try {
        const signedData = JSON.parse(savedSigned);
        // Try to restore blobs from localStorage
        const documentsWithBlobs = signedData.map((doc: any) => {
          const blobData = localStorage.getItem(`signedBlob_${doc.id}`);
          if (blobData) {
            try {
              // Convert data URL back to blob
              fetch(blobData).then(response => response.blob()).then(blob => {
                doc.signedBlob = blob;
              });
            } catch (error) {
              console.warn('Could not restore blob for document:', doc.id);
            }
          }
          return doc;
        });
        setSignedDocuments(documentsWithBlobs);
      } catch (error) {
        console.error('Error loading signed documents:', error);
      }
    }

    // Set active PDF
    const activePdf = localStorage.getItem('activePdfId');
    if (activePdf) {
      setSelectedPdf(activePdf);
    }
  }, []);

  // Save PDFs to localStorage (metadata only)
  const savePDFsToStorage = (pdfs: UploadedPDF[]) => {
    const pdfMetadata = pdfs.map(pdf => ({
      id: pdf.id,
      name: pdf.name,
      uploadedAt: pdf.uploadedAt,
      isActive: pdf.isActive,
      // File object can't be serialized, so we exclude it
    }));
    localStorage.setItem('adminUploadedPDFs', JSON.stringify(pdfMetadata));
  };

  // Save signed documents to localStorage (metadata only)
  const saveSignedToStorage = (docs: SignedDocument[]) => {
    const docMetadata = docs.map(doc => ({
      id: doc.id,
      originalPdfId: doc.originalPdfId,
      originalPdfName: doc.originalPdfName,
      signedAt: doc.signedAt,
      signatureDataUrl: doc.signatureDataUrl,
      signerInfo: doc.signerInfo,
      // Blob can't be serialized
    }));
    localStorage.setItem('adminSignedDocuments', JSON.stringify(docMetadata));
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    
    try {
      const file = files[0];
      
      // Validate file type
      if (file.type !== 'application/pdf') {
        alert('❌ Please upload only PDF files.');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('❌ File size must be less than 10MB.');
        return;
      }

      const newPDF: UploadedPDF = {
        id: Date.now().toString(),
        name: file.name,
        file: file,
        uploadedAt: new Date().toLocaleString(),
        isActive: uploadedPDFs.length === 0, // First upload is automatically active
      };

      const updatedPDFs = [...uploadedPDFs, newPDF];
      setUploadedPDFs(updatedPDFs);
      savePDFsToStorage(updatedPDFs);

      // If this is the first PDF, make it active
      if (uploadedPDFs.length === 0) {
        setSelectedPdf(newPDF.id);
        localStorage.setItem('activePdfId', newPDF.id);
        // Store the actual file for the agreement page
        const reader = new FileReader();
        reader.onload = () => {
          localStorage.setItem('activePdfData', reader.result as string);
        };
        reader.readAsDataURL(file);
      }

      alert('✅ PDF uploaded successfully!');
    } catch (error) {
      console.error('Error uploading PDF:', error);
      alert('❌ Failed to upload PDF. Please try again.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const setActivePDF = (pdfId: string) => {
    const pdf = uploadedPDFs.find(p => p.id === pdfId);
    if (!pdf) return;

    const updatedPDFs = uploadedPDFs.map(p => ({
      ...p,
      isActive: p.id === pdfId
    }));
    
    setUploadedPDFs(updatedPDFs);
    setSelectedPdf(pdfId);
    savePDFsToStorage(updatedPDFs);
    localStorage.setItem('activePdfId', pdfId);

    // Store the file data if available
    if (pdf.file) {
      const reader = new FileReader();
      reader.onload = () => {
        localStorage.setItem('activePdfData', reader.result as string);
        localStorage.setItem('activePdfName', pdf.name);
      };
      reader.readAsDataURL(pdf.file);
    }

    alert(`✅ "${pdf.name}" is now the active agreement document.`);
  };

  const deletePDF = (pdfId: string) => {
    const pdf = uploadedPDFs.find(p => p.id === pdfId);
    if (!pdf) return;

    if (window.confirm(`Are you sure you want to delete "${pdf.name}"?`)) {
      const updatedPDFs = uploadedPDFs.filter(p => p.id !== pdfId);
      setUploadedPDFs(updatedPDFs);
      savePDFsToStorage(updatedPDFs);

      // If deleted PDF was active, clear active status
      if (pdf.isActive) {
        localStorage.removeItem('activePdfId');
        localStorage.removeItem('activePdfData');
        localStorage.removeItem('activePdfName');
        setSelectedPdf('');
      }

      // Remove related signed documents
      const updatedSigned = signedDocuments.filter(doc => doc.originalPdfId !== pdfId);
      setSignedDocuments(updatedSigned);
      saveSignedToStorage(updatedSigned);

      alert('✅ PDF deleted successfully.');
    }
  };

  const downloadSignedDocument = (doc: SignedDocument) => {
    if (doc.signedBlob) {
      const url = URL.createObjectURL(doc.signedBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `signed_${doc.originalPdfName.replace('.pdf', '')}_${new Date(doc.signedAt).toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      // Try fallback method
      const blobData = localStorage.getItem(`signedBlob_${doc.id}`);
      if (blobData) {
        const link = document.createElement('a');
        link.href = blobData;
        link.download = `signed_${doc.originalPdfName.replace('.pdf', '')}_${new Date(doc.signedAt).toISOString().split('T')[0]}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        alert('❌ Signed document data not available. Document may have been signed in a previous session.');
      }
    }
  };

  const deleteSignedDocument = (docId: string) => {
    const doc = signedDocuments.find(d => d.id === docId);
    if (!doc) return;

    if (window.confirm(`Are you sure you want to delete this signed document from "${doc.originalPdfName}"?`)) {
      const updatedSigned = signedDocuments.filter(d => d.id !== docId);
      setSignedDocuments(updatedSigned);
      saveSignedToStorage(updatedSigned);
      
      // Remove the blob from localStorage
      localStorage.removeItem(`signedBlob_${docId}`);
      
      alert('✅ Signed document deleted successfully.');
    }
  };

  const viewSignedDocument = (doc: SignedDocument) => {
    setViewingDocument(doc);
  };

  // Listen for new signed documents from AgreementPage
  useEffect(() => {
    const handleSignedDocument = (event: CustomEvent) => {
      const signedDoc: SignedDocument = event.detail;
      const updatedSigned = [...signedDocuments, signedDoc];
      setSignedDocuments(updatedSigned);
      saveSignedToStorage(updatedSigned);
    };

    window.addEventListener('documentSigned', handleSignedDocument as EventListener);
    
    return () => {
      window.removeEventListener('documentSigned', handleSignedDocument as EventListener);
    };
  }, [signedDocuments]);

  const filteredPDFs = uploadedPDFs.filter(pdf =>
    pdf.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSigned = signedDocuments.filter(doc =>
    doc.originalPdfName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (doc.signerInfo?.name && doc.signerInfo.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (doc.signerInfo?.email && doc.signerInfo.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => window.history.back()}
            className="flex items-center text-blue-600 hover:text-blue-800 transition-colors duration-200 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Client Selection
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Users className="h-8 w-8 mr-3 text-blue-600" />
                Admin Dashboard
              </h1>
              <p className="text-lg text-gray-600 mt-1">
                Manage agreement documents and view signed submissions
              </p>
            </div>
            
            {/* Stats */}
            <div className="flex space-x-4">
              <div className="bg-white rounded-lg p-4 shadow-md text-center">
                <p className="text-2xl font-bold text-blue-600">{uploadedPDFs.length}</p>
                <p className="text-sm text-gray-600">Total PDFs</p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-md text-center">
                <p className="text-2xl font-bold text-green-600">{signedDocuments.length}</p>
                <p className="text-sm text-gray-600">Signed Docs</p>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Upload className="h-6 w-6 mr-2 text-blue-600" />
            Upload Agreement Document
          </h2>
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors duration-200">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
            
            {isUploading ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
                <p className="text-gray-600">Uploading PDF...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <Plus className="h-12 w-12 text-gray-400 mb-4" />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors duration-200"
                >
                  Choose PDF File
                </button>
                <p className="text-gray-500 text-sm mt-2">
                  Upload PDF documents for client agreements (Max 10MB)
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6">
          <div className="flex space-x-1 bg-gray-200 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('pdfs')}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                activeTab === 'pdfs'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <FileText className="h-5 w-5 mr-2" />
              PDF Documents ({uploadedPDFs.length})
            </button>
            <button
              onClick={() => setActiveTab('signed')}
              className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                activeTab === 'signed'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <CheckCircle className="h-5 w-5 mr-2" />
              Signed Documents ({signedDocuments.length})
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab === 'pdfs' ? 'PDF documents' : 'signed documents, signers, or emails'}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'pdfs' ? (
          /* PDF Documents */
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <FileText className="h-6 w-6 mr-2 text-blue-600" />
              Uploaded PDF Documents
            </h2>
            
            {filteredPDFs.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {uploadedPDFs.length === 0 ? 'No PDF documents uploaded yet.' : 'No documents match your search.'}
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredPDFs.map((pdf) => (
                  <div key={pdf.id} className={`border-2 rounded-lg p-4 transition-all duration-200 ${
                    pdf.isActive ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-white hover:border-blue-300'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <FileText className={`h-8 w-8 mr-3 ${pdf.isActive ? 'text-green-600' : 'text-gray-400'}`} />
                        <div>
                          <h3 className="font-semibold text-gray-900 flex items-center">
                            {pdf.name}
                            {pdf.isActive && (
                              <span className="ml-2 bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                                Active
                              </span>
                            )}
                          </h3>
                          <p className="text-sm text-gray-500 flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            Uploaded: {pdf.uploadedAt}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {!pdf.isActive && (
                          <button
                            onClick={() => setActivePDF(pdf.id)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Set Active
                          </button>
                        )}
                        <button
                          onClick={() => deletePDF(pdf.id)}
                          className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors duration-200"
                          title="Delete PDF"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Signed Documents */
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <CheckCircle className="h-6 w-6 mr-2 text-green-600" />
              Signed Documents
            </h2>
            
            {filteredSigned.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {signedDocuments.length === 0 ? 'No signed documents yet.' : 'No documents match your search.'}
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredSigned.map((doc) => (
                  <div key={doc.id} className="border border-gray-200 rounded-lg p-4 hover:border-green-300 transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <CheckCircle className="h-8 w-8 mr-3 text-green-600" />
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {doc.originalPdfName}
                          </h3>
                          <p className="text-sm text-gray-500 flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            Signed: {new Date(doc.signedAt).toLocaleString()}
                          </p>
                          {doc.signerInfo?.name && (
                            <p className="text-sm text-gray-500">
                              Signer: {doc.signerInfo.name}
                            </p>
                          )}
                          {doc.signerInfo?.email && (
                            <p className="text-sm text-gray-500">
                              Email: {doc.signerInfo.email}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {doc.signatureDataUrl && (
                          <div className="flex items-center">
                            <img 
                              src={doc.signatureDataUrl} 
                              alt="Signature" 
                              className="h-8 w-16 border rounded object-contain bg-white"
                              title="Digital Signature"
                            />
                          </div>
                        )}
                        
                        <button
                          onClick={() => viewSignedDocument(doc)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </button>
                        
                        <button
                          onClick={() => downloadSignedDocument(doc)}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download
                        </button>
                        
                        <button
                          onClick={() => deleteSignedDocument(doc.id)}
                          className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors duration-200"
                          title="Delete signed document"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* PDF Viewer Modal */}
        {viewingDocument && (
          <PDFViewerModal
            document={viewingDocument}
            onClose={() => setViewingDocument(null)}
          />
        )}
      </div>
    </div>
  );
};

export default AdminPage;