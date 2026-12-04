/**
 * Shared data layer for AURA Luxe.
 * Used by the storefront (index.html) and the admin panel.
 * Products and orders are stored in localStorage, so admin edits appear on the store.
 */
const StoreData = (function () {
    const PRODUCTS_KEY = 'aura_admin_products';
    const ORDERS_KEY = 'aura_admin_orders';

    const PORTION_LABELS = {
        'shoes': 'Shoes',
        'clothes': 'Clothes',
        'light-jewellery': 'Light Jewellery',
        'heavy-jewellery': 'Heavy Jewellery'
    };

    const PORTION_GRADIENTS = {
        'shoes': 'from-amber-100 via-orange-50 to-stone-200',
        'clothes': 'from-emerald-100 via-teal-50 to-stone-100',
        'light-jewellery': 'from-sky-100 via-blue-50 to-amber-50',
        'heavy-jewellery': 'from-rose-200 via-amber-100 to-orange-100'
    };

    const PORTION_ICONS = {
        'shoes': 'footprints',
        'clothes': 'shirt',
        'light-jewellery': 'gem',
        'heavy-jewellery': 'crown'
    };

    // Default catalog (same items as the original storefront)
    const DEFAULT_PRODUCTS = [
        { id: 'sh-1', portion: 'shoes', title: 'Verona Suede Penny Loafers', pricePKR: 8500, rating: 4.8, reviews: 42, badge: 'Bestseller', sizeLabel: 'Available Sizes (EU)', sizes: ['39','40','41','42','43'], image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=800&h=600&q=80', description: 'Hand-stitched Italian suede loafers featuring memory-foam insoles and flexible rubber outsoles.' },
        { id: 'sh-2', portion: 'shoes', title: 'Aurelia Crystal Block Heels', pricePKR: 11200, rating: 4.9, reviews: 67, badge: 'Evening Edit', sizeLabel: 'Available Sizes (EU)', sizes: ['36','37','38','39','40'], image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&h=600&q=80', description: 'Champagne-gold metallic heels with delicate crystal straps and a stable block heel.' },
        { id: 'sh-3', portion: 'shoes', title: 'CloudStride Minimalist Sneakers', pricePKR: 7400, rating: 4.7, reviews: 89, badge: 'Everyday', sizeLabel: 'Available Sizes (EU)', sizes: ['38','39','40','41','42','44'], image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&h=600&q=80', description: 'Ultra-lightweight sneakers with breathable knit lining and cushioned arch support.' },
        { id: 'sh-4', portion: 'shoes', title: 'Zari Embroidered Velvet Khussa', pricePKR: 5800, rating: 4.9, reviews: 114, badge: 'Festive Craft', sizeLabel: 'Available Sizes (EU)', sizes: ['36','37','38','39','40','41'], image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&h=600&q=80', description: 'Artisan-crafted velvet khussa embellished with antique gold dabka and resham threadwork.' },
        { id: 'cl-1', portion: 'clothes', title: 'Ivory Silk Embroidered 3-Piece Suit', pricePKR: 16500, rating: 4.9, reviews: 53, badge: 'Festive Pret', sizeLabel: 'Select Size', sizes: ['XS','S','M','L','XL'], image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&h=600&q=80', description: 'Raw-silk kameez with tonal thread embroidery, tailored trousers and an organza dupatta.' },
        { id: 'cl-2', portion: 'clothes', title: 'Tailored Charcoal Linen Blazer', pricePKR: 12800, rating: 4.7, reviews: 31, badge: 'Smart Formal', sizeLabel: 'Select Size', sizes: ['S','M','L','XL'], image: 'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?auto=format&fit=crop&w=800&h=600&q=80', description: 'Structured blazer in breathable linen-cotton blend with horn buttons and satin lining.' },
        { id: 'cl-3', portion: 'clothes', title: 'Botanical Block-Print Lawn Co-ord', pricePKR: 6900, rating: 4.8, reviews: 95, badge: 'Summer Casual', sizeLabel: 'Select Size', sizes: ['XS','S','M','L'], image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&h=600&q=80', description: 'Relaxed-fit printed cotton-lawn two-piece for effortless daytime comfort.' },
        { id: 'cl-4', portion: 'clothes', title: 'Crimson Velvet Evening Shawl & Kurta', pricePKR: 21500, rating: 5.0, reviews: 28, badge: 'Luxury Couture', sizeLabel: 'Select Size', sizes: ['S','M','L'], image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&h=600&q=80', description: 'Plush micro-velvet kurta with heritage tila borders, complete with a matching shawl.' },
        { id: 'cl-5', portion: 'clothes', title: 'Pakistani Lawn Kameez & Cambric Shalwar', pricePKR: 5400, rating: 4.8, reviews: 142, badge: 'Lawn Season', sizeLabel: 'Select Size', sizes: ['S','M','L','XL'], image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&h=600&q=80', description: 'Breezy printed lawn kameez with cambric shalwar and a chiffon dupatta.' },
        { id: 'cl-6', portion: 'clothes', title: 'Chikankari Hand-Embroidered Kurta', pricePKR: 9800, rating: 4.9, reviews: 76, badge: 'Lucknowi Craft', sizeLabel: 'Select Size', sizes: ['S','M','L','XL'], image: 'https://images.unsplash.com/photo-1609505848912-b7c3b8b4beda?auto=format&fit=crop&w=800&h=600&q=80', description: 'Fine cotton-voile kurta hand-worked in classic white chikankari threadwork.' },
        { id: 'cl-7', portion: 'clothes', title: "Girls' Embroidered Shalwar Kameez Set", pricePKR: 6800, rating: 4.9, reviews: 64, badge: 'Kids Festive', sizeLabel: 'Select Age (Years)', sizes: ['2Y','4Y','6Y','8Y','10Y','12Y'], image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?auto=format&fit=crop&w=800&h=600&q=80', description: 'Soft cotton-silk kameez with zari and resham embroidery on the neckline and sleeves, paired with straight cambric shalwar and a matching dupatta.' },
        { id: 'cl-8', portion: 'clothes', title: "Men's Ivory Sherwani-Style Achkan", pricePKR: 34500, rating: 4.9, reviews: 36, badge: 'Formal Wear', sizeLabel: 'Select Size', sizes: ['38','40','42','44'], image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&h=600&q=80', description: 'Tailored ivory achkan with fine gold thread motifs and a matching churidar.' },
        { id: 'lj-1', portion: 'light-jewellery', title: 'Dainty 18K Gold Solitaire Pendant Chain', pricePKR: 4200, rating: 4.9, reviews: 128, badge: 'Everyday Minimal', sizeLabel: 'Weight & Finish', sizes: ['3.2g • 18K Gold Vermeil','Water-Resistant'], image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&h=600&q=80', description: 'Featherlight 16-inch chain with a bezel-set cubic zirconia solitaire.' },
        { id: 'lj-2', portion: 'light-jewellery', title: 'Freshwater Pearl Drop Huggie Hoops', pricePKR: 3600, rating: 4.8, reviews: 84, badge: 'Office Chic', sizeLabel: 'Weight & Finish', sizes: ['4.1g Pair • Sterling Base','Detachable Pearls'], image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&h=600&q=80', description: 'Delicate gold huggies with luminous baroque pearls that can be worn two ways.' },
        { id: 'lj-3', portion: 'light-jewellery', title: 'Celestial Starburst Stackable Ring Trio', pricePKR: 3900, rating: 4.7, reviews: 61, badge: 'Set of 3', sizeLabel: 'Ring Size', sizes: ['US 6','US 7','US 8'], image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&h=600&q=80', description: 'Three slim bands studded with micro-pavé crystals, worn solo or stacked.' },
        { id: 'lj-4', portion: 'light-jewellery', title: 'Sleek Clover Tennis Link Bracelet', pricePKR: 4800, rating: 4.9, reviews: 73, badge: 'Gift Favorite', sizeLabel: 'Weight & Length', sizes: ['5.0g • Adjustable 6.5"-7.5"'], image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=800&h=600&q=80', description: 'Mother-of-pearl clover motifs on a fine gold-plated chain with adjustable clasp.' },
        { id: 'hj-1', portion: 'heavy-jewellery', title: 'Maharani Jadau Kundan Bridal Choker Set', pricePKR: 48500, rating: 5.0, reviews: 39, badge: 'Bridal Heirloom', sizeLabel: 'Set Includes & Weight', sizes: ['Choker + Jhumkas + Tikka','145g Heritage Brass-Gold'], image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=800&h=600&q=80', description: 'Regal Kundan choker with uncut polki stones and matching chandbali jhumkas.' },
        { id: 'hj-2', portion: 'heavy-jewellery', title: 'Nizam Hyderabadi Satlada Pearl Haar', pricePKR: 39000, rating: 4.9, reviews: 24, badge: 'Royal Heritage', sizeLabel: 'Set Includes & Weight', sizes: ['7-Layer Necklace + Earrings','128g Hand-Strung'], image: 'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?auto=format&fit=crop&w=800&h=600&q=80', description: 'Seven-tiered pearl haar with ruby-emerald navratan side plaques.' },
        { id: 'hj-3', portion: 'heavy-jewellery', title: 'Antique Gold Polki Peacock Kadas (Pair)', pricePKR: 26500, rating: 4.8, reviews: 47, badge: 'Statement Bangles', sizeLabel: 'Bangle Size', sizes: ['2.4 (Small)','2.6 (Medium)','2.8 (Large)'], image: 'https://images.unsplash.com/photo-1600721391689-2564bb8055de?auto=format&fit=crop&w=800&h=600&q=80', description: 'Heavy bridal kadas with twin peacock motifs and meenakari enamel detailing.' },
        { id: 'hj-4', portion: 'heavy-jewellery', title: 'Sheeshmahal Oversized Saharay Jhumkas', pricePKR: 18900, rating: 4.9, reviews: 58, badge: 'Festive Statement', sizeLabel: 'Weight & Support', sizes: ['62g Pair • Triple-Tier Pearl Saharay'], image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=800&h=600&q=80', description: 'Dome jhumkas with pearl ear-chains that distribute weight comfortably.' },
        { id: 'hj-5', portion: 'heavy-jewellery', title: 'Pakistani Polki Bridal Jhumka Set', pricePKR: 32500, rating: 4.9, reviews: 46, badge: 'Pakistani Bridal', sizeLabel: 'Set Includes & Weight', sizes: ['Jhumka + Tikka + Passa','96g Gold-Plated Brass'], image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&h=600&q=80', description: 'Traditional bridal jhumka set with uncut polki stones, tikka and passa.' },
        { id: 'hj-6', portion: 'heavy-jewellery', title: 'Meenakari Kundan Tikka & Nath Set', pricePKR: 14800, rating: 4.8, reviews: 52, badge: 'Festive Heritage', sizeLabel: 'Set Includes', sizes: ['Maang Tikka + Nath','Meenakari Enamel Work'], image: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=800&h=600&q=80', description: 'Classic kundan tikka with a nath featuring hand-set stones and meenakari enamel.' },
        { id: 'hj-7', portion: 'heavy-jewellery', title: 'Pakistani Bridal Haar with Pearl Drops', pricePKR: 29500, rating: 4.9, reviews: 33, badge: 'Barat Special', sizeLabel: 'Length & Weight', sizes: ['Adjustable Dori Clasp','118g Gold-Finish'], image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&h=600&q=80', description: 'Layered bridal necklace with a kundan centerpiece and hanging pearl drops.' },
        { id: 'hj-8', portion: 'heavy-jewellery', title: 'Meenakari Chandbali Earrings (Pair)', pricePKR: 9800, rating: 4.7, reviews: 68, badge: 'Eid Favourite', sizeLabel: 'Weight & Finish', sizes: ['22g Pair • Gold-Tone Meenakari','Lightweight Post-Back'], image: 'https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=800&h=600&q=80', description: 'Crescent chandbalis with hand-painted meenakari flowers and pearl fringes.' }
    ];

    // Default sample orders for the admin to start with
    const DEFAULT_ORDERS = [
        { id: 'AUR-1001', date: '2026-01-12T10:30:00', customer: 'Ayesha Khan', phone: '+92 300 1234567', address: 'House 14, Street 3, DHA Phase 5, Lahore', items: [{ productId: 'cl-1', title: 'Ivory Silk Embroidered 3-Piece Suit', spec: 'M', qty: 1, price: 16500 }], shipping: 0, total: 16500, status: 'pending', notes: '' },
        { id: 'AUR-1002', date: '2026-01-13T14:05:00', customer: 'Hira Malik', phone: '+92 321 7654321', address: 'Flat 2B, Block 7, Gulshan-e-Iqbal, Karachi', items: [{ productId: 'cl-4', title: 'Crimson Velvet Evening Shawl & Kurta', spec: 'S', qty: 1, price: 21500 }], shipping: 0, total: 21500, status: 'shipped', notes: 'Gift wrap please' },
        { id: 'AUR-1003', date: '2026-01-14T09:15:00', customer: 'Sana Iqbal', phone: '+92 333 1122334', address: 'Street 9, F-10, Islamabad', items: [{ productId: 'lj-1', title: 'Dainty 18K Gold Solitaire Pendant Chain', spec: '3.2g • 18K Gold Vermeil', qty: 2, price: 4200 }], shipping: 350, total: 8750, status: 'delivered', notes: '' }
    ];

    function read(key, fallback) {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            if (Array.isArray(saved)) return saved;
        } catch (e) { /* ignore */ }
        localStorage.setItem(key, JSON.stringify(fallback));
        return JSON.parse(JSON.stringify(fallback));
    }

    function write(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    return {
        PORTION_LABELS,
        PORTION_GRADIENTS,
        PORTION_ICONS,

        getProducts() {
            return read(PRODUCTS_KEY, DEFAULT_PRODUCTS);
        },
        saveProducts(list) {
            write(PRODUCTS_KEY, list);
        },

        getOrders() {
            return read(ORDERS_KEY, DEFAULT_ORDERS);
        },
        saveOrders(list) {
            write(ORDERS_KEY, list);
        },

        addOrder(order) {
            const orders = this.getOrders();
            orders.push(order);
            this.saveOrders(orders);
            return order;
        },

        nextOrderId() {
            const orders = this.getOrders();
            const max = orders.reduce((m, o) => {
                const n = parseInt(String(o.id).replace(/\D/g, ''), 10);
                return isNaN(n) ? m : Math.max(m, n);
            }, 1000);
            return 'AUR-' + (max + 1);
        },

        resetToDefaults() {
            localStorage.removeItem(PRODUCTS_KEY);
            localStorage.removeItem(ORDERS_KEY);
        }
    };
})();