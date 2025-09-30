const { useState, useRef } = React;

const FileUpload = () => {
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, success, error
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const fileInputRef = useRef(null);

    // Sample classes - in a real app, this would come from an API
    const classes = [
        { id: 'cs3398', name: 'CS 3398 - Software Engineering' },
        { id: 'cs3354', name: 'CS 3354 - Data Structures' },
        { id: 'math2413', name: 'MATH 2413 - Calculus I' },
        { id: 'engl1301', name: 'ENGL 1301 - Composition I' }
    ];

    // Allowed file types
    const allowedFileTypes = {
        'application/pdf': '.pdf',
        'image/jpeg': '.jpg, .jpeg',
        'image/png': '.png',
        'image/gif': '.gif',
        'image/webp': '.webp',
        'application/msword': '.doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
        'text/plain': '.txt'
    };

    const maxFileSize = 10 * 1024 * 1024; // 10MB

    const validateFile = (file) => {
        const errors = [];

        // Check file type
        if (!allowedFileTypes[file.type]) {
            errors.push(`${file.name}: Unsupported file type. Allowed types: PDF, Images (JPG, PNG, GIF, WebP), Word docs, TXT`);
        }

        // Check file size
        if (file.size > maxFileSize) {
            errors.push(`${file.name}: File too large. Maximum size is 10MB`);
        }

        return errors;
    };

    const handleFileSelect = (event) => {
        const files = Array.from(event.target.files);
        const errors = [];
        const validFiles = [];

        files.forEach(file => {
            const fileErrors = validateFile(file);
            if (fileErrors.length > 0) {
                errors.push(...fileErrors);
            } else {
                validFiles.push(file);
            }
        });

        if (errors.length > 0) {
            setErrorMessage(errors.join('\n'));
            setUploadStatus('error');
        } else {
            setSelectedFiles(validFiles);
            setErrorMessage('');
            setUploadStatus('idle');
        }
    };

    const handleClassChange = (event) => {
        setSelectedClass(event.target.value);
    };

    const handleUpload = async () => {
        if (!selectedClass) {
            setErrorMessage('Please select a class');
            setUploadStatus('error');
            return;
        }

        if (selectedFiles.length === 0) {
            setErrorMessage('Please select at least one file');
            setUploadStatus('error');
            return;
        }

        setUploadStatus('uploading');
        setUploadProgress(0);
        setErrorMessage('');

        try {
            for (let i = 0; i < selectedFiles.length; i++) {
                const file = selectedFiles[i];
                const formData = new FormData();
                
                // Create note object
                const note = {
                    userId: 'current-user', // In a real app, get from auth context
                    classId: selectedClass,
                    className: classes.find(c => c.id === selectedClass)?.name || '',
                    noteContent: `Uploaded file: ${file.name}`,
                    filePath: file.name,
                    uploadDate: new Date().toISOString()
                };

                formData.append('note', JSON.stringify(note));
                formData.append('file', file);

                // Simulate upload progress
                const progressInterval = setInterval(() => {
                    setUploadProgress(prev => {
                        const newProgress = prev + (100 / selectedFiles.length / 10);
                        return newProgress >= 100 ? 100 : newProgress;
                    });
                }, 100);

                const response = await fetch('/api/notes/upload', {
                    method: 'POST',
                    body: formData
                });

                clearInterval(progressInterval);

                if (!response.ok) {
                    throw new Error(`Upload failed for ${file.name}: ${response.statusText}`);
                }

                // Update progress
                setUploadProgress(((i + 1) / selectedFiles.length) * 100);
            }

            setUploadStatus('success');
            setSuccessMessage(`Successfully uploaded ${selectedFiles.length} file(s) to ${classes.find(c => c.id === selectedClass)?.name}`);
            
            // Reset form
            setSelectedFiles([]);
            setSelectedClass('');
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

        } catch (error) {
            setUploadStatus('error');
            setErrorMessage(`Upload failed: ${error.message}`);
        }
    };

    const handleDragOver = (event) => {
        event.preventDefault();
        event.stopPropagation();
    };

    const handleDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();
        
        const files = Array.from(event.dataTransfer.files);
        const errors = [];
        const validFiles = [];

        files.forEach(file => {
            const fileErrors = validateFile(file);
            if (fileErrors.length > 0) {
                errors.push(...fileErrors);
            } else {
                validFiles.push(file);
            }
        });

        if (errors.length > 0) {
            setErrorMessage(errors.join('\n'));
            setUploadStatus('error');
        } else {
            setSelectedFiles(validFiles);
            setErrorMessage('');
            setUploadStatus('idle');
        }
    };

    const removeFile = (index) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="w-full">
            <div className="card">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary-500 to-primary-600 text-white p-8 text-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-black opacity-10"></div>
                    <div className="relative z-10">
                        <div className="mb-4">
                            <svg className="w-12 h-12 mx-auto" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M10 9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold mb-2">Upload Notes</h2>
                        <p className="text-primary-100">Organize your study materials with AI-powered features</p>
                    </div>
                </div>

                <div className="p-8">
                    {/* Class Selection */}
                    <div className="mb-6">
                        <label htmlFor="classSelect" className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M4 19.5C4 18.837 4.263 18.201 4.732 17.732C5.201 17.263 5.837 17 6.5 17H17.5C18.163 17 18.799 17.263 19.268 17.732C19.737 18.201 20 18.837 20 19.5V20C20 20.2652 19.8946 20.5196 19.7071 20.7071C19.5196 20.8946 19.2652 21 19 21H5C4.73478 21 4.48043 20.8946 4.29289 20.7071C4.10536 20.5196 4 20.2652 4 20V19.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M7 7V5C7 4.20435 7.31607 3.44129 7.87868 2.87868C8.44129 2.31607 9.20435 2 10 2H14C14.7956 2 15.5587 2.31607 16.1213 2.87868C16.6839 3.44129 17 4.20435 17 5V7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M7 7H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Select Class
                        </label>
                        <div className="relative">
                            <select 
                                id="classSelect"
                                className="form-select"
                                value={selectedClass}
                                onChange={handleClassChange}
                            >
                                <option value="">Choose a class...</option>
                                {classes.map(cls => (
                                    <option key={cls.id} value={cls.id}>{cls.name}</option>
                                ))}
                            </select>
                            <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </div>
                    </div>

                    {/* File Upload Area */}
                    <div className="mb-6">
                        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M17 8L12 3L7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M12 3V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Upload Files
                        </label>
                        <div 
                            className={`upload-area ${uploadStatus === 'uploading' ? 'border-primary-500 bg-primary-50' : ''}`}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <div className="text-center">
                                <div className="mb-4">
                                    <svg className="w-16 h-16 mx-auto text-primary-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M17 8L12 3L7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M12 3V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    {uploadStatus === 'uploading' ? 'Uploading...' : 'Drag & drop files here'}
                                </h3>
                                <p className="text-gray-600 mb-4">
                                    or <span className="text-primary-600 font-semibold underline">browse files</span> from your device
                                </p>
                                <div className="flex justify-center gap-2 mb-4 flex-wrap">
                                    <span className="px-3 py-1 bg-white border border-gray-300 rounded-full text-xs font-medium text-gray-600">PDF</span>
                                    <span className="px-3 py-1 bg-white border border-gray-300 rounded-full text-xs font-medium text-gray-600">Images</span>
                                    <span className="px-3 py-1 bg-white border border-gray-300 rounded-full text-xs font-medium text-gray-600">Word</span>
                                    <span className="px-3 py-1 bg-white border border-gray-300 rounded-full text-xs font-medium text-gray-600">TXT</span>
                                </div>
                                <p className="text-sm text-gray-500">Maximum file size: 10MB</p>
                            </div>
                        </div>
                        <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.doc,.docx,.txt"
                            onChange={handleFileSelect}
                            style={{ display: 'none' }}
                        />
                    </div>

                    {/* Selected Files */}
                    {selectedFiles.length > 0 && (
                        <div className="mb-6">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-base font-semibold text-gray-900">Selected Files</h4>
                                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">{selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="space-y-3">
                                {selectedFiles.map((file, index) => (
                                    <div key={index} className="file-item">
                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                            <div className="flex-shrink-0">
                                                <svg className="w-6 h-6 text-gray-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.89 22 5.99 22H18C19.1 22 20 21.1 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                    <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                </svg>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                                                <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                            </div>
                                        </div>
                                        <button 
                                            type="button" 
                                            className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all duration-200"
                                            onClick={() => removeFile(index)}
                                            aria-label={`Remove ${file.name}`}
                                        >
                                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                                <path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Progress Bar */}
                    {uploadStatus === 'uploading' && (
                        <div className="mb-6">
                            <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-sm font-medium text-gray-900">Uploading files...</span>
                                    <span className="text-sm font-semibold text-primary-600">{Math.round(uploadProgress)}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div 
                                        className="progress-fill"
                                        style={{ width: `${uploadProgress}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Status Messages */}
                    {errorMessage && (
                        <div className="status-message error mb-6" role="alert">
                            <div className="flex-shrink-0 mt-0.5">
                                <svg className="w-5 h-5 text-error-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                                    <path d="M15 9L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M9 9L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                            <div className="flex-1">
                                <strong className="block text-sm font-semibold text-error-800 mb-1">Upload Failed</strong>
                                <p className="text-sm text-error-700">{errorMessage}</p>
                            </div>
                        </div>
                    )}

                    {successMessage && (
                        <div className="status-message success mb-6" role="alert">
                            <div className="flex-shrink-0 mt-0.5">
                                <svg className="w-5 h-5 text-success-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22 11.08V12C21.9988 14.1564 21.3005 16.2547 20.0093 17.9818C18.7182 19.7088 16.9033 20.9725 14.8354 21.5839C12.7674 22.1953 10.5573 22.1219 8.53447 21.3746C6.51168 20.6273 4.78465 19.2461 3.61096 17.4371C2.43727 15.628 1.87979 13.4881 2.02168 11.3363C2.16356 9.18455 2.99721 7.13631 4.39828 5.49706C5.79935 3.85781 7.69279 2.71537 9.79619 2.24013C11.8996 1.7649 14.1003 1.98232 16.07 2.85999" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M22 4L12 14.01L9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </div>
                            <div className="flex-1">
                                <strong className="block text-sm font-semibold text-success-800 mb-1">Upload Successful</strong>
                                <p className="text-sm text-success-700">{successMessage}</p>
                            </div>
                        </div>
                    )}

                    {/* Upload Button */}
                    <div className="mt-8">
                        <button 
                            type="button" 
                            className={`w-full btn-primary flex items-center justify-center gap-2 ${uploadStatus === 'uploading' ? 'opacity-60 cursor-not-allowed' : ''}`}
                            onClick={handleUpload}
                            disabled={uploadStatus === 'uploading' || selectedFiles.length === 0 || !selectedClass}
                        >
                            {uploadStatus === 'uploading' ? (
                                <>
                                    <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2"/>
                                        <path d="M12 3C16.9706 3 21 7.02944 21 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                    </svg>
                                    <span>Uploading...</span>
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M17 8L12 3L7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        <path d="M12 3V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    <span>Upload Files</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Export for global use
window.FileUpload = FileUpload;
