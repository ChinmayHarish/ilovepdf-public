
import { ShieldCheck, Star, Users, Zap } from "lucide-react";

export function TrustSection() {
    return (
        <section className="bg-white py-16 border-t border-border">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
                    <div className="flex flex-col items-center p-6 rounded-lg bg-gray-50 border border-gray-100">
                        <Users className="h-10 w-10 text-primary mb-4" />
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">16.5 Million</h3>
                        <p className="text-gray-600">Daily users trust our tools</p>
                    </div>
                    <div className="flex flex-col items-center p-6 rounded-lg bg-gray-50 border border-gray-100">
                        <Star className="h-10 w-10 text-yellow-400 mb-4 fill-current" />
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">4.9/5</h3>
                        <p className="text-gray-600">Average user rating</p>
                    </div>
                    <div className="flex flex-col items-center p-6 rounded-lg bg-gray-50 border border-gray-100">
                        <ShieldCheck className="h-10 w-10 text-green-500 mb-4" />
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">ISO 27001</h3>
                        <p className="text-gray-600">Certified Information Security</p>
                    </div>
                    <div className="flex flex-col items-center p-6 rounded-lg bg-gray-50 border border-gray-100">
                        <Zap className="h-10 w-10 text-blue-500 mb-4" />
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">#1</h3>
                        <p className="text-gray-600">Most-used online PDF software</p>
                    </div>
                </div>
            </div>
        </section>
    );
}
