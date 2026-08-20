import React, { useState } from 'react';
import {
  X,
  AlertTriangle,
  Send,
  Loader2,
  CheckCircle2,
  MapPin,
  Clock,
  Radio,
} from 'lucide-react';
import { api } from '../../services/api';
import { CivicAlert } from '../../types';

interface AlertBroadcastModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAlertBroadcast: (newAlert: CivicAlert) => void;
}

const cityZones = ['All Zones', 'Indiranagar', 'Koramangala', 'HSR Layout', 'Whitefield', 'Central Business District'];

export const AlertBroadcastModal: React.FC<AlertBroadcastModalProps> = ({
  isOpen,
  onClose,
  onAlertBroadcast,
}) => {
  const [title, setTitle] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [type, setType] = useState<string>('warning');
  const [priority, setPriority] = useState<string>('high');
  const [affectedZone, setAffectedZone] = useState<string>('All Zones');
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      alert('Please fill out the alert title and advisory text.');
      return;
    }

    setIsBroadcasting(true);
    try {
      const newAlert = await api.createAlert({
        title: title.trim(),
        message: message.trim(),
        type,
        priority,
        affectedAreas: affectedZone === 'All Zones' ? ['Metro Citywide'] : [affectedZone],
      });
      onAlertBroadcast(newAlert);
      onClose();
    } catch (err: any) {
      alert('Broadcast failed: ' + err.message);
    } finally {
      setIsBroadcasting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white text-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-rose-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-950/30 flex items-center justify-center font-bold">
              <Radio className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold">Citywide Civic Alert Broadcast</h2>
              <p className="text-xs text-rose-100">Publish immediate public safety or maintenance advisory</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-rose-700 p-1 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleBroadcast} className="p-6 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Advisory Headline / Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Heavy Waterlogging & Traffic Diversion on Outer Ring Road"
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-rose-500 font-semibold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Advisory Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2 focus:outline-none focus:border-rose-500 font-medium"
              >
                <option value="warning">Warning / Weather</option>
                <option value="maintenance">Scheduled Maintenance</option>
                <option value="emergency">Critical Emergency</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Target Zone</label>
              <select
                value={affectedZone}
                onChange={(e) => setAffectedZone(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-2 focus:outline-none focus:border-rose-500 font-medium"
              >
                {cityZones.map((zone) => (
                  <option key={zone} value={zone}>
                    {zone}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Detailed Public Advisory Message *
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. Due to water main replacement, vehicular movement on 100ft road will be single lane between 10PM and 5AM."
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="pt-2 flex justify-between items-center">
            <button
              type="button"
              onClick={onClose}
              className="text-slate-600 hover:text-slate-900 text-xs font-semibold px-4 py-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBroadcasting}
              className="bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition"
            >
              {isBroadcasting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>Transmit Broadcast</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
