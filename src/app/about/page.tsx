import { Footer } from "@/components/layout/Footer";

export default function AboutPage() {
    return (
        <div className="container mx-auto px-4 py-16 max-w-4xl">
            <h1 className="text-4xl font-bold mb-8 text-gray-900">About Us</h1>
            <div className="prose prose-lg text-gray-600">
                <p className="mb-6">
                    iLovePDF Clone is born from the need to make checking and processing PDF files easy and accessible to everyone.
                    We believe that working with documents shouldn't be a hassle.
                </p>
                <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">Our Mission</h2>
                <p className="mb-6">
                    Our mission is to provide free, accessible, and top-quality PDF tools to students, teachers, professionals, and anyone who needs them.
                    We strive to keep our interface providing the best user experience while handling your files securely.
                </p>
                <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">Privacy First</h2>
                <p>
                    We guarantee that your files are yours alone. All files uploaded are processed automatically and deleted from our servers after 2 hours.
                    Check our Privacy Policy for more details.
                </p>
            </div>
        </div>
    );
}
