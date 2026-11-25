"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Dialog = exports.SupportModeBanner = exports.Card = exports.Badge = exports.Input = exports.Button = void 0;
exports.cn = cn;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importDefault(require("react"));
const clsx_1 = require("clsx");
const tailwind_merge_1 = require("tailwind-merge");
function cn(...inputs) {
    return (0, tailwind_merge_1.twMerge)((0, clsx_1.clsx)(inputs));
}
const Button = ({ className, variant = 'primary', size = 'md', children, ...props }) => {
    const base = 'inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#345CF5] focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
    const variants = {
        primary: 'bg-[#345CF5] text-white hover:bg-[#2949D5] active:bg-[#1E3BB8] shadow-sm',
        secondary: 'bg-white text-[#202522] hover:bg-[#F1F3F0] active:bg-[#EEF0EC] border border-[#D7DDD7] shadow-xs',
        danger: 'bg-[#C43D42] text-white hover:bg-[#A83236] active:bg-[#8D282C] shadow-sm',
        ghost: 'text-[#202522] hover:bg-[#F1F3F0] hover:text-[#202522]',
        outline: 'border border-[#D7DDD7] text-[#202522] hover:bg-[#F1F3F0] active:bg-[#EEF0EC]',
    };
    const sizes = {
        sm: 'text-xs px-2.5 py-1.5 h-8 gap-1.5',
        md: 'text-sm px-4 py-2 h-10 gap-2',
        lg: 'text-base px-5 py-2.5 h-12 gap-2.5',
    };
    return ((0, jsx_runtime_1.jsx)("button", { className: cn(base, variants[variant], sizes[size], className), ...props, children: children }));
};
exports.Button = Button;
exports.Input = react_1.default.forwardRef(({ className, label, error, id, ...props }, ref) => {
    return ((0, jsx_runtime_1.jsxs)("div", { className: "w-full space-y-1.5 text-left", children: [label && ((0, jsx_runtime_1.jsx)("label", { htmlFor: id, className: "block text-xs font-semibold text-[#59615C]", children: label })), (0, jsx_runtime_1.jsx)("input", { id: id, ref: ref, className: cn('w-full h-10 px-3 py-2 text-sm text-[#202522] bg-white border border-[#D7DDD7] rounded-lg placeholder:text-[#7C857E]', 'focus:outline-none focus:ring-2 focus:ring-[#345CF5] focus:border-transparent transition-colors', 'disabled:bg-[#EEF0EC] disabled:cursor-not-allowed', error && 'border-[#C43D42] focus:ring-[#C43D42]', className), ...props }), error && (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#C43D42] font-medium", children: error })] }));
});
exports.Input.displayName = 'Input';
const Badge = ({ status, className, children }) => {
    const styles = {
        ACTIVE: 'bg-[#E8F5E9] text-[#1F8754] border-[#C8E6C9]',
        APPROVED: 'bg-[#E8F5E9] text-[#1F8754] border-[#C8E6C9]',
        PENDING: 'bg-[#FFF8E1] text-[#A56A12] border-[#FFE082]',
        IN_REVIEW: 'bg-[#E9EDFF] text-[#2446C9] border-[#C2D0FF]',
        REJECTED: 'bg-[#FFEBEE] text-[#C43D42] border-[#FFCDD2]',
        ARCHIVED: 'bg-[#F1F3F0] text-[#59615C] border-[#D7DDD7]',
    };
    const label = children || status.replace('_', ' ');
    return ((0, jsx_runtime_1.jsx)("span", { className: cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-colors', styles[status] || styles.ARCHIVED, className), children: label }));
};
exports.Badge = Badge;
// 4. Card & Content Panel (Section 10.4)
const Card = ({ className, children, ...props }) => {
    return ((0, jsx_runtime_1.jsx)("div", { className: cn('bg-white border border-[#E7EAE6] rounded-xl p-5 shadow-xs text-[#202522] transition-shadow hover:shadow-sm', className), ...props, children: children }));
};
exports.Card = Card;
const SupportModeBanner = ({ grantId, reason, expiresAt, onRevoke, }) => {
    return ((0, jsx_runtime_1.jsxs)("div", { className: "w-full bg-[#FFF8E1] border-b border-[#FFE082] text-[#A56A12] px-4 py-2.5 flex items-center justify-between text-sm font-semibold shadow-xs sticky top-0 z-50", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { className: "bg-[#A56A12] text-white px-2 py-0.5 rounded text-xs tracking-wider uppercase font-bold", children: "SUPPORT ACCESS ACTIVE" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-[#202522] font-medium", children: ["Grant: ", (0, jsx_runtime_1.jsx)("code", { className: "bg-[#FFE082]/40 text-[#202522] px-1.5 py-0.5 rounded text-xs font-mono", children: grantId }), " \u2014 ", reason, " (Expires: ", new Date(expiresAt).toLocaleTimeString(), ")"] })] }), onRevoke && ((0, jsx_runtime_1.jsx)("button", { onClick: onRevoke, className: "bg-[#C43D42] text-white hover:bg-[#A83236] text-xs px-3 py-1 rounded-md transition-colors cursor-pointer font-medium", children: "Revoke Access Now" }))] }));
};
exports.SupportModeBanner = SupportModeBanner;
const Dialog = ({ isOpen, onClose, title, description, children, className, }) => {
    if (!isOpen)
        return null;
    return ((0, jsx_runtime_1.jsx)("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(24,30,26,0.32)] backdrop-blur-xs animate-in fade-in duration-150", children: (0, jsx_runtime_1.jsxs)("div", { className: cn('w-full max-w-lg bg-white border border-[#D7DDD7] rounded-2xl p-6 shadow-xl text-[#202522] space-y-4 animate-in zoom-in-95 duration-150', className), children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start justify-between border-b border-[#E7EAE6] pb-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-lg font-bold text-[#202522] tracking-tight", children: title }), description && (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#59615C] mt-0.5", children: description })] }), (0, jsx_runtime_1.jsx)("button", { onClick: onClose, className: "text-[#7C857E] hover:text-[#202522] hover:bg-[#F1F3F0] rounded-lg p-1 text-sm font-semibold cursor-pointer", children: "\u2715" })] }), (0, jsx_runtime_1.jsx)("div", { children: children })] }) }));
};
exports.Dialog = Dialog;
