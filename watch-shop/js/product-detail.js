// ===== PRODUCT DETAIL PAGE =====

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    if (!productId) {
        window.location.href = 'products.html';
        return;
    }

    const product = products.find(p => p.id === productId);
    if (!product) {
        window.location.href = 'products.html';
        return;
    }

    displayProductDetail(product);
    loadRelatedProducts(product);
});

function displayProductDetail(product) {
    const container = document.getElementById('productDetailContent');
    
    const mainImage = product.images && product.images.length > 0 ? product.images[0] : product.image;
    
    container.innerHTML = `
        <div class="product-detail-images">
            <div class="main-image">
                <img id="mainProductImage" src="${mainImage}" alt="${product.name}">
            </div>
            <div class="thumbnail-images">
                ${(product.images || [product.image]).map((img, idx) => `
                    <img src="${img}" alt="Thumbnail ${idx + 1}" 
                         onclick="document.getElementById('mainProductImage').src='${img}'">
                `).join('')}
            </div>
        </div>

        <div class="product-detail-info">
            <div class="product-header">
                <h1>${product.name}</h1>
                <div class="rating">
                    <div class="stars">
                        ${Array(5).fill().map((_, i) => `
                            <i class="fas fa-star" style="color: ${i < Math.floor(product.rating || 0) ? '#ffc107' : '#ddd'}"></i>
                        `).join('')}
                    </div>
                    <span class="review-count">${product.reviews || 0} đánh giá</span>
                </div>
            </div>

            <div class="product-price">
                <span class="price">${formatPrice(product.price)}</span>
                ${product.originalPrice ? `<span class="original-price">${formatPrice(product.originalPrice)}</span>` : ''}
            </div>

            <div class="product-specs">
                <p><strong>Thương hiệu:</strong> ${product.brand || 'N/A'}</p>
                <p><strong>Mã SP:</strong> ${product.sku || 'N/A'}</p>
                <p><strong>Tính trạng:</strong> ${product.condition || 'Còn 2 sản phẩm'}</p>
            </div>

            <div class="product-quantity">
                <label>Số lượng:</label>
                <div class="quantity-input">
                    <button type="button" id="decreaseQty" onclick="decreaseQuantity()">
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" id="quantityInput" value="1" min="1" max="${product.stock || 10}">
                    <button type="button" id="increaseQty" onclick="increaseQuantity()">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <p class="stock-info">Còn ${product.stock || 0} sản phẩm</p>
            </div>

            <div class="product-actions">
                <button class="btn btn-primary" id="addToCartBtn" onclick="handleAddToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i> Thêm vào giỏ hàng
                </button>
                <button class="btn btn-secondary" onclick="handleBuyNow(${product.id})">
                    Mua ngay
                </button>
                <button class="btn btn-icon" onclick="toggleWishlist(${product.id})">
                    <i class="far fa-heart"></i>
                </button>
            </div>

            <div class="product-benefits">
                <div class="benefit">
                    <i class="fas fa-shield-alt"></i>
                    <div>
                        <h4>Bảo hành Trọn đời</h4>
                        <p>Chính hãng 100%</p>
                    </div>
                </div>
                <div class="benefit">
                    <i class="fas fa-undo"></i>
                    <div>
                        <h4>Đổi trả trong 30 ngày</h4>
                        <p>Nếu không hài lòng</p>
                    </div>
                </div>
                <div class="benefit">
                    <i class="fas fa-shipping-fast"></i>
                    <div>
                        <h4>Miễn phí vận chuyển</h4>
                        <p>Cho đơn trên 5 triệu</p>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Update breadcrumb
    document.getElementById('breadcrumbProduct').textContent = product.name;

    // Display description
    const descTab = document.getElementById('description');
    descTab.innerHTML = `<p>${product.description || 'Không có mô tả'}</p>`;

    // Display specifications
    if (product.specifications) {
        const specsTab = document.getElementById('specifications');
        let specsHTML = '<table class="specs-table"><tbody>';
        for (let [key, value] of Object.entries(product.specifications)) {
            specsHTML += `<tr><td><strong>${key}</strong></td><td>${value}</td></tr>`;
        }
        specsHTML += '</tbody></table>';
        specsTab.innerHTML = specsHTML;
    }

    // Load reviews
    loadProductReviews(product.id);
}

function handleAddToCart(productId) {
    const quantity = parseInt(document.getElementById('quantityInput').value);
    
    if (quantity < 1) {
        showToast('Số lượng phải lớn hơn 0', 'error');
        return;
    }
    
    cart.addItem(productId, quantity);
}

function handleBuyNow(productId) {
    const quantity = parseInt(document.getElementById('quantityInput').value);
    
    if (quantity < 1) {
        showToast('Số lượng phải lớn hơn 0', 'error');
        return;
    }
    
    cart.addItem(productId, quantity);
    setTimeout(() => {
        window.location.href = 'checkout.html';
    }, 500);
}

function increaseQuantity() {
    const input = document.getElementById('quantityInput');
    const max = parseInt(input.max);
    let val = parseInt(input.value) + 1;
    if (val <= max) input.value = val;
}

function decreaseQuantity() {
    const input = document.getElementById('quantityInput');
    let val = parseInt(input.value) - 1;
    if (val >= 1) input.value = val;
}

function toggleWishlist(productId) {
    const btn = event.target.closest('button');
    btn.classList.toggle('active');
    showToast(btn.classList.contains('active') ? 'Đã thêm vào yêu thích' : 'Đã xóa khỏi yêu thích');
}

function loadRelatedProducts(currentProduct) {
    const container = document.getElementById('relatedProducts');
    const related = products
        .filter(p => p.brand === currentProduct.brand && p.id !== currentProduct.id)
        .slice(0, 4);

    if (related.length === 0) {
        container.innerHTML = '<p>Không có sản phẩm liên quan</p>';
        return;
    }

    container.innerHTML = related.map(product => `
        <div class="product-card">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
                ${product.discount ? `<span class="discount-badge">-${product.discount}%</span>` : ''}
            </div>
            <div class="product-info">
                <h3><a href="product-detail.html?id=${product.id}">${product.name}</a></h3>
                <p class="product-price">${formatPrice(product.price)}</p>
                <button class="btn-add-cart" onclick="addToCart(${product.id})">
                    <i class="fas fa-shopping-cart"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function loadProductReviews(productId) {
    const reviews = JSON.parse(localStorage.getItem('reviews')) || {};
    const productReviews = reviews[productId] || [];
    
    const reviewsList = document.getElementById('reviewsList');
    const reviewCount = document.getElementById('reviewCount');
    const totalReviews = document.getElementById('totalReviews');
    const avgRating = document.getElementById('avgRating');
    const avgStars = document.getElementById('avgStars');
    
    reviewCount.textContent = productReviews.length;
    totalReviews.textContent = productReviews.length;
    
    if (productReviews.length === 0) {
        reviewsList.innerHTML = '<p>Chưa có đánh giá</p>';
        avgRating.textContent = '0.0';
        avgStars.innerHTML = Array(5).fill().map(() => '<i class="far fa-star"></i>').join('');
        return;
    }
    
    const avg = (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1);
    avgRating.textContent = avg;
    avgStars.innerHTML = Array(5).fill().map((_, i) => 
        `<i class="fas fa-star" style="color: ${i < Math.floor(avg) ? '#ffc107' : '#ddd'}"></i>`
    ).join('');
    
    reviewsList.innerHTML = productReviews.map(review => `
        <div class="review-item">
            <div class="review-header">
                <div class="review-author">
                    <strong>${review.author}</strong>
                    <div class="stars">
                        ${Array(5).fill().map((_, i) => 
                            `<i class="fas fa-star" style="color: ${i < review.rating ? '#ffc107' : '#ddd'}"></i>`
                        ).join('')}
                    </div>
                </div>
            </div>
            <p class="review-content">${review.content}</p>
            <p class="review-date">${new Date(review.date).toLocaleDateString('vi-VN')}</p>
        </div>
    `).join('');
}

// Handle review form submission
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('reviewForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const urlParams = new URLSearchParams(window.location.search);
            const productId = parseInt(urlParams.get('id'));
            
            const rating = document.querySelector('.star-input i.active')?.dataset.rating || 5;
            const author = form.querySelector('input[type="text"]').value;
            const content = form.querySelector('textarea').value;
            
            let reviews = JSON.parse(localStorage.getItem('reviews')) || {};
            if (!reviews[productId]) reviews[productId] = [];
            
            reviews[productId].push({
                rating: parseInt(rating),
                author,
                content,
                date: new Date().toISOString()
            });
            
            localStorage.setItem('reviews', JSON.stringify(reviews));
            loadProductReviews(productId);
            form.reset();
            showToast('Cảm ơn đánh giá của bạn!');
        });
    }
});

// Star rating input
document.addEventListener('DOMContentLoaded', () => {
    const starInputs = document.querySelectorAll('.star-input i');
    starInputs.forEach(star => {
        star.addEventListener('click', () => {
            const rating = star.dataset.rating;
            starInputs.forEach(s => {
                if (s.dataset.rating <= rating) {
                    s.classList.remove('far');
                    s.classList.add('fas', 'active');
                } else {
                    s.classList.remove('fas', 'active');
                    s.classList.add('far');
                }
            });
        });
    });
});

// Utility functions
function formatPrice(price) {
    return price.toLocaleString('vi-VN') + ' đ';
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}