import { motion } from 'framer-motion';
import { CreditCard as CreditCardIcon, Trash2, Edit2 } from 'lucide-react';

interface CreditCardProps {
  id: string;
  cardNumber: string;
  cardholderName: string;
  expiryDate: string;
  cardType: 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';
  nickname?: string;
  isPrimary?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

const cardTypeColors = {
  visa: 'from-blue-600 to-blue-800',
  mastercard: 'from-red-600 to-orange-600',
  amex: 'from-gray-700 to-gray-900',
  discover: 'from-orange-600 to-orange-800',
  unknown: 'from-gray-600 to-gray-800',
};

const cardTypeLogos = {
  visa: (
    <svg viewBox="0 0 48 32" className="h-8 w-auto fill-current text-white">
      <path d="M19.4 2.5h-5.4l-3.3 13.2h5.4l3.3-13.2zm11.8 8.6c0-1.8-2.3-3.7-7.2-3.9-3.5-.2-5.6.7-5.6.7l.7 3.6s2.2-.9 5-.8c1.7.1 2.5.5 2.5 1.3 0 .6-.4.9-.4.9-1.5-.2-3.4-.1-5.1.6-2.2.9-3.7 2.6-3.7 4.6 0 3 2.3 4.4 4.7 4.4 2.8 0 4.1-1.5 4.6-2.1h.1l.3 1.8h4.8l-2.1-10.5c.1-.2.2-.4.2-.6l1.2-.4zm-5.3 4.5c0 .2-.9 3.5-3.6 3.5-1.2 0-1.8-.7-1.8-1.5 0-1.2.9-2.1 3.1-2.5 1.1-.2 2.1-.3 2.3-.3v.8zm9.8-11h-3.9s-.9 0-1.4 1l-5.2 12.2h5.4l1.1-3h6.5l.6 3h4.8l-4.2-13.2h-3.7zm.6 7.6h-4.2l2.7-6.7.9 6.7h.6z"/>
    </svg>
  ),
  mastercard: (
    <svg viewBox="0 0 48 32" className="h-8 w-auto">
      <circle cx="15" cy="16" r="11" fill="#EB001B"/>
      <circle cx="25" cy="16" r="11" fill="#F79E1B"/>
      <path d="M20 7.5c-2.1 2.3-3.5 5.3-3.5 8.5s1.4 6.2 3.5 8.5c2.1-2.3 3.5-5.3 3.5-8.5s-1.4-6.2-3.5-8.5z" fill="#FF5F00"/>
    </svg>
  ),
  amex: (
    <svg viewBox="0 0 48 32" className="h-8 w-auto fill-current text-white">
      <path d="M2 8h8l1.5 3.5 1.5-3.5h8v10.5l6-10.5h7l6 10.5v-10.5h8v16h-8l-6-10v10h-8l-1.5-3.5h-7l-1.5 3.5h-13v-16zm6 4l-1.5 3.5h3l-1.5-3.5z"/>
    </svg>
  ),
  discover: (
    <svg viewBox="0 0 48 32" className="h-8 w-auto fill-current text-white">
      <text x="2" y="20" className="text-sm font-bold">DISCOVER</text>
    </svg>
  ),
  unknown: (
    <CreditCardIcon className="h-8 w-auto text-white" />
  ),
};

export default function CreditCard({
  id,
  cardNumber,
  cardholderName,
  expiryDate,
  cardType,
  nickname,
  isPrimary,
  onEdit,
  onDelete,
}: CreditCardProps) {
  const maskCardNumber = (number: string) => {
    const cleaned = number.replace(/\s/g, '');
    const lastFour = cleaned.slice(-4);
    return `•••• •••• •••• ${lastFour}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="relative group"
    >
      <div
        className={`relative w-full h-48 sm:h-56 rounded-2xl bg-gradient-to-br ${cardTypeColors[cardType]} shadow-xl overflow-hidden`}
      >
        {/* Card background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-32 translate-x-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-24 -translate-x-24"></div>
        </div>

        {/* Card content */}
        <div className="relative h-full p-6 flex flex-col justify-between text-white">
          <div className="flex items-start justify-between">
            <div>
              {nickname && (
                <span className="text-xs bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                  {nickname}
                </span>
              )}
              {isPrimary && (
                <span className="ml-2 text-xs bg-yellow-400/80 text-gray-900 px-2 py-1 rounded-full font-medium">
                  Primary
                </span>
              )}
            </div>
            <div className="opacity-80">
              {cardTypeLogos[cardType]}
            </div>
          </div>

          <div>
            <div className="font-mono text-xl sm:text-2xl tracking-wider mb-4">
              {maskCardNumber(cardNumber)}
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs opacity-70 mb-1">Cardholder</p>
                <p className="font-medium uppercase tracking-wide text-sm">
                  {cardholderName}
                </p>
              </div>
              <div>
                <p className="text-xs opacity-70 mb-1">Expires</p>
                <p className="font-medium">{expiryDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Chip */}
        <div className="absolute top-20 left-6 w-12 h-10 rounded bg-gradient-to-br from-yellow-200 to-yellow-400 opacity-90"></div>
      </div>

      {/* Action buttons (visible on hover) */}
      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        {onEdit && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onEdit}
            className="p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white transition-colors shadow-lg"
            aria-label="Edit card"
          >
            <Edit2 className="w-4 h-4 text-gray-700" />
          </motion.button>
        )}
        {onDelete && (
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onDelete}
            className="p-2 bg-red-500/90 backdrop-blur-sm rounded-lg hover:bg-red-600 transition-colors shadow-lg"
            aria-label="Delete card"
          >
            <Trash2 className="w-4 h-4 text-white" />
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
