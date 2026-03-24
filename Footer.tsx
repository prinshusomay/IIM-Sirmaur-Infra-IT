export default function Footer() {
  return (
    <footer className="bg-iim-dark-blue text-white pt-16 pb-8 border-t-4 border-iim-yellow mt-auto">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12 border-b border-white/10 pb-12">
          <div className="space-y-6">
            <div className="bg-white p-2 rounded-lg inline-block">
              <img 
                src="https://www.iimsirmaur.ac.in/sites/default/files/logo_0.png" 
                alt="IIM Sirmaur Logo" 
                className="h-16 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg mb-4 text-iim-yellow uppercase tracking-wider">IIM Sirmaur Infra-IT</h3>
              <p className="text-blue-100 text-sm leading-relaxed mb-4 font-medium">
                Dedicated to maintaining and improving campus infrastructure through transparent, efficient complaint resolution and IT support.
              </p>
              <p className="text-blue-200 text-xs leading-relaxed">
                Indian Institute of Management Sirmaur,<br />
                Rampur Ghat Road, Paonta Sahib,<br />
                Himachal Pradesh, India - 173025
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-heading font-bold text-lg mb-6 text-white uppercase tracking-wider border-b-2 border-iim-yellow pb-2 inline-block">Quick Links</h3>
            <ul className="space-y-4 text-sm text-blue-100">
              <li><a href="/" className="hover:text-iim-yellow transition-colors font-semibold flex items-center gap-2"><span>›</span> Overview & Home</a></li>
              <li><a href="/submit" className="hover:text-iim-yellow transition-colors font-semibold flex items-center gap-2"><span>›</span> Submit New Issue</a></li>
              <li><a href="/track" className="hover:text-iim-yellow transition-colors font-semibold flex items-center gap-2"><span>›</span> Track Issue Status</a></li>
              <li><a href="/admin" className="hover:text-iim-yellow transition-colors font-semibold flex items-center gap-2"><span>›</span> Admin Access Portal</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading font-bold text-lg mb-6 text-white uppercase tracking-wider border-b-2 border-iim-yellow pb-2 inline-block">Contact Support</h3>
            <ul className="space-y-4 text-sm text-blue-100">
              <li className="flex flex-col gap-1">
                <span className="text-iim-yellow font-bold uppercase text-[10px] tracking-widest">Committee</span>
                <span className="font-semibold">Infra-IT Committee</span>
              </li>
              <li className="flex flex-col gap-1">
                <span className="text-iim-yellow font-bold uppercase text-[10px] tracking-widest">Email Address</span>
                <a href="mailto:bms.infra-it@iimsirmaur.ac.in" className="hover:text-iim-yellow transition-colors underline font-semibold">bms.infra-it@iimsirmaur.ac.in</a>
              </li>
              <li className="flex flex-col gap-1">
                <span className="text-iim-yellow font-bold uppercase text-[10px] tracking-widest">Official Website</span>
                <a href="https://www.iimsirmaur.ac.in/" target="_blank" className="hover:text-iim-yellow transition-colors underline font-semibold">www.iimsirmaur.ac.in</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-xs text-blue-200 font-medium">
            &copy; {new Date().getFullYear()} Indian Institute of Management Sirmaur. All rights reserved.
          </div>
          <div className="font-heading text-[10px] font-bold tracking-[0.4em] text-white/80 uppercase">
            Developed by <span className="text-iim-yellow">Prinshu Somay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
