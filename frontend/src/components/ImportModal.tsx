import React, { useState } from 'react';
import axios from 'axios';
import { X, Upload, FileSpreadsheet, CheckCircle, AlertTriangle } from 'lucide-react';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ImportModal: React.FC<ImportModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus('idle');
      setMessage('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post('http://localhost:8080/api/bookings/upload-csv', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setStatus('success');
      setMessage('Arquivo importado com sucesso!');
      setTimeout(() => {
          onSuccess();
          onClose();
      }, 1500);
    } catch (error) {
      console.error(error);
      setStatus('error');
      setMessage('Erro ao importar arquivo. Verifique o formato.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all scale-100">
        <div className="flex justify-between items-center p-6 border-b border-slate-100">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            Importar Reservas
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-8">
            <div className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors ${file ? 'border-emerald-400 bg-emerald-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}`}>
                <input 
                    type="file" 
                    accept=".csv,.xlsx" 
                    onChange={handleFileChange} 
                    className="hidden" 
                    id="file-upload"
                />
                
                {status === 'success' ? (
                    <div className="text-emerald-600 flex flex-col items-center">
                        <CheckCircle className="w-12 h-12 mb-3" />
                        <p className="font-semibold">Sucesso!</p>
                    </div>
                ) : status === 'error' ? (
                    <div className="text-rose-600 flex flex-col items-center">
                         <AlertTriangle className="w-12 h-12 mb-3" />
                         <p className="font-semibold">Erro no envio</p>
                    </div>
                ) : file ? (
                     <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center w-full h-full">
                        <FileSpreadsheet className="w-12 h-12 text-emerald-600 mb-3" />
                        <p className="text-sm font-medium text-slate-900">{file.name}</p>
                        <p className="text-xs text-slate-500 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                     </label>
                ) : (
                    <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center w-full h-full">
                        <div className="p-4 bg-indigo-50 rounded-full mb-3 text-indigo-600">
                            <Upload className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-medium text-slate-700">Clique para selecionar</p>
                        <p className="text-xs text-slate-500 mt-1">Suporta CSV ou Excel</p>
                    </label>
                )}
            </div>

            {message && (
                <p className={`text-sm text-center mt-4 ${status === 'success' ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {message}
                </p>
            )}

            <div className="mt-8 flex gap-3">
                <button 
                    onClick={onClose}
                    className="flex-1 py-2.5 px-4 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                >
                    Cancelar
                </button>
                <button 
                    onClick={handleUpload}
                    disabled={!file || uploading}
                    className="flex-1 py-2.5 px-4 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {uploading ? 'Enviando...' : 'Importar'}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
