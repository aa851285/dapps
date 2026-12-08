
import { Link } from "react-router-dom";
import {
    FaShieldAlt,
    FaFileContract,
    FaLock,
    FaCreditCard,
    FaExclamationTriangle,
    FaArrowRight,
} from "react-icons/fa";

const links = [
    {
        title: "Terms of Service",
        description: "Member agreement and platform rules",
        icon: FaFileContract,
        path: "/legal/terms",
        enabled: true,
    },
    {
        title: "Privacy Policy",
        description: "How member information is handled",
        icon: FaLock,
        path: "/legal/privacy",
        enabled: true,
    },
    {
        title: "Subscriptions & Billing",
        description: "Membership and recurring payments",
        icon: FaCreditCard,
        enabled: false,
    },
    {
        title: "Member Safety",
        description: "Community standards and reporting",
        icon: FaExclamationTriangle,
        enabled: false,
    },
];

export default function LegalCenter() {
    return (
        <section className="border-t border-white/10 bg-[#17111f] px-5 py-16 sm:px-8">
            <div className="mx-auto max-w-6xl">

                <div className="mx-auto max-w-2xl text-center">
                    <div className="mx-auto flex h-15 w-15 items-center justify-center rounded-2xl bg-brand/15 text-brand">
                        <FaShieldAlt size={26} />
                    </div>

                    <h2 className="mt-6 font-heading text-3xl font-bold text-white">
                        Legal & Member Protection Center
                    </h2>

                    <p className="mt-4 text-sm leading-8 text-gray-400">
                        Learn about your rights, responsibilities,
                        account safety and LastLink membership policies.
                    </p>
                </div>

                <div className="mt-10 grid gap-4 sm:grid-cols-2">
                    {links.map(({ title, description, icon: Icon, path, enabled }) => {
                        const content = (
                            <>
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand-light">
                                    <Icon size={20} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h3 className="text-sm font-bold text-white">
                                        {title}
                                    </h3>

                                    <p className="mt-2 text-xs leading-6 text-gray-400">
                                        {description}
                                    </p>

                                    {!enabled && (
                                        <span className="mt-2 inline-block text-[11px] text-gray-500">
                                            Policy being prepared
                                        </span>
                                    )}
                                </div>

                                {enabled && (
                                    <FaArrowRight className="text-brand-light" />
                                )}
                            </>
                        );

                        return enabled ? (
                            <Link
                                key={title}
                                to={path}
                                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-brand/40"
                            >
                                {content}
                            </Link>
                        ) : (
                            <div
                                key={title}
                                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5"
                            >
                                {content}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
