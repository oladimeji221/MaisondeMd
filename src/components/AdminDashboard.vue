<template>
  <transition name="modal-fade">
    <div v-if="isOpen" class="admin-overlay">
      <!-- ==================== PASSWORD AUTHENTICATION GATE ==================== -->
      <div v-if="!isAuthenticated" class="admin-login-screen">
        <div class="admin-login-card">
          <MonogramLogo theme="burgundy" size="md" :showTagline="true" />
          <span class="login-eyebrow">PRIVATE ATELIER PORTAL</span>
          <h2>Admin Dashboard Sign In</h2>
          <p class="login-sub">
            This area is restricted to authorized Maison de MD administrators. Enter your atelier password to manage products, prices, categories, and images.
          </p>

          <form class="login-form" @submit.prevent="handleLoginSubmit">
            <div class="form-field">
              <label for="admin-pass-input">Atelier Admin Password</label>
              <input
                id="admin-pass-input"
                v-model="passwordInput"
                type="password"
                placeholder="Enter admin password..."
                required
                autofocus
              />
            </div>

            <p v-if="loginError" class="login-error">{{ loginError }}</p>

            <button type="submit" class="btn-luxury" style="width: 100%">
              Unlock Atelier Dashboard
            </button>
            <button
              type="button"
              class="btn-luxury-outline"
              style="width: 100%"
              @click="$emit('close')"
            >
              ← Return to Public Storefront
            </button>
          </form>
        </div>
      </div>

      <!-- ==================== AUTHENTICATED DASHBOARD SHELL ==================== -->
      <div v-else class="admin-shell">
        <!-- Top Admin Header -->
        <header class="admin-topbar">
          <div class="admin-brand-left">
            <MonogramLogo theme="light" size="sm" />
            <div class="admin-title-block">
              <span class="admin-eyebrow">MAISON DE MD • PRIVATE ATELIER CMS</span>
              <h2>Store, Categories &amp; Cloud Dashboard</h2>
            </div>
          </div>

          <div class="admin-topbar-actions">
            <!-- Cloud Status Pills -->
            <button
              class="cloud-status-pill"
              :class="{ connected: sanityWriteReady }"
              @click="activeTab = 'cloud'"
              title="Configure Sanity.io Backend"
            >
              <span class="status-dot"></span>
              Sanity.io: {{ sanityWriteReady ? 'Connected' : sanityReadReady ? 'Read-Only' : 'Local Mode' }}
            </button>

            <button
              class="cloud-status-pill"
              :class="{ connected: paystackReady }"
              @click="activeTab = 'cloud'"
              title="Configure Paystack Payments"
            >
              <span class="status-dot"></span>
              Paystack: {{ paystackMode === 'live' ? 'Live' : paystackMode === 'test' ? 'Test Mode' : 'Setup Needed' }}
            </button>

            <button
              class="cloud-status-pill"
              :class="{ connected: cloudinaryReady }"
              @click="activeTab = 'cloud'"
              title="Configure Cloudinary Image Storage"
            >
              <span class="status-dot"></span>
              Cloudinary: {{ cloudinaryReady ? 'CDN Active' : 'Local Fallback' }}
            </button>

            <span v-if="state.lastSavedAt" class="save-indicator">
              ✓ Saved {{ state.lastSavedAt }}
            </span>

            <button class="admin-btn-secondary" @click="exportBackupJson" title="Download backup JSON">
              Export JSON
            </button>

            <button class="admin-btn-secondary" @click="handleLogout" title="Lock Admin Session">
              🔒 Lock
            </button>

            <button class="admin-btn-primary" @click="handleManualSave">
              ✓ Save &amp; Exit
            </button>
          </div>
        </header>

        <!-- Main Dashboard Workspace -->
        <div class="admin-workspace">
          <!-- Left Sidebar Navigation -->
          <aside class="admin-sidebar">
            <nav class="admin-nav">
              <button
                class="admin-tab-btn"
                :class="{ active: activeTab === 'products' }"
                @click="activeTab = 'products'"
              >
                <span class="tab-icon">✦</span>
                <div>
                  <strong>Products, Prices &amp; Stock</strong>
                  <small>{{ products.length }} items • Stock qty, prices &amp; photos</small>
                </div>
              </button>

              <button
                class="admin-tab-btn"
                :class="{ active: activeTab === 'orders' }"
                @click="activeTab = 'orders'"
              >
                <span class="tab-icon">₦</span>
                <div>
                  <strong>Orders &amp; Paystack Sales</strong>
                  <small>{{ orders.length }} paid order{{ orders.length === 1 ? '' : 's' }} • Receipts &amp; dispatch</small>
                </div>
              </button>

              <button
                class="admin-tab-btn"
                :class="{ active: activeTab === 'categories' }"
                @click="activeTab = 'categories'"
              >
                <span class="tab-icon">❖</span>
                <div>
                  <strong>Categories Manager</strong>
                  <small>{{ categories.length }} categories • Add, edit &amp; photos</small>
                </div>
              </button>

              <button
                class="admin-tab-btn"
                :class="{ active: activeTab === 'contacts' }"
                @click="activeTab = 'contacts'"
              >
                <span class="tab-icon">☏</span>
                <div>
                  <strong>Contact &amp; Socials</strong>
                  <small>WhatsApp, Phone, Instagram &amp; TikTok</small>
                </div>
              </button>

              <button
                class="admin-tab-btn"
                :class="{ active: activeTab === 'brand' }"
                @click="activeTab = 'brand'"
              >
                <span class="tab-icon">♛</span>
                <div>
                  <strong>Brand Story &amp; Images</strong>
                  <small>Tagline, mission, vision &amp; brand photos</small>
                </div>
              </button>

              <button
                class="admin-tab-btn"
                :class="{ active: activeTab === 'media' }"
                @click="activeTab = 'media'"
              >
                <span class="tab-icon">▣</span>
                <div>
                  <strong>Cloudinary Image Library</strong>
                  <small>Upload new single beanie/hairband photos</small>
                </div>
              </button>

              <button
                class="admin-tab-btn"
                :class="{ active: activeTab === 'cloud' }"
                @click="activeTab = 'cloud'"
              >
                <span class="tab-icon">☁</span>
                <div>
                  <strong>Paystack, Sanity &amp; Cloudinary</strong>
                  <small>Payments, database CMS &amp; image CDN</small>
                </div>
              </button>
            </nav>

            <!-- Quick Summary Card -->
            <div class="sidebar-summary-card">
              <h4>Live Store Summary</h4>
              <div class="sum-row">
                <span>Paystack:</span>
                <strong>{{ paystackMode === 'live' ? 'Live Keys' : paystackMode === 'test' ? 'Test Mode' : 'Not Set' }}</strong>
              </div>
              <div class="sum-row">
                <span>Backend:</span>
                <strong>{{ sanityWriteReady ? 'Sanity.io Cloud' : 'Local + Browser' }}</strong>
              </div>
              <div class="sum-row">
                <span>Total Units in Stock:</span>
                <strong>{{ totalStockUnits }}</strong>
              </div>
              <div class="sum-row">
                <span>Out of Stock Items:</span>
                <strong :style="{ color: outOfStockCount > 0 ? '#dc2626' : '#166534' }">{{ outOfStockCount }}</strong>
              </div>
              <div class="sum-row">
                <span>Paid Orders:</span>
                <strong>{{ orders.length }}</strong>
              </div>
            </div>
          </aside>

          <!-- Right Content Area -->
          <section class="admin-content">
            <!-- ==================== TAB 1: PRODUCTS, IMAGES & PRICES ==================== -->
            <div v-if="activeTab === 'products'" class="admin-panel">
              <!-- Quick Category Bulk Price Bar -->
              <div class="bulk-price-card">
                <div class="bulk-info">
                  <span class="panel-eyebrow">ONE-CLICK CATEGORY PRICING</span>
                  <h3>Quick Category Price Updater</h3>
                  <p>Update the price for all single items in a category at once, or edit individual items below.</p>
                </div>

                <div class="bulk-controls-grid">
                  <div class="bulk-field">
                    <label>All Hair Bands (₦)</label>
                    <div class="bulk-input-row">
                      <input v-model.number="bulkPrices.hairbands" type="number" step="500" />
                      <button @click="applyBulkCategoryPrice('Hair Bands', bulkPrices.hairbands)">
                        Apply
                      </button>
                    </div>
                  </div>

                  <div class="bulk-field">
                    <label>All Silk Scarves (₦)</label>
                    <div class="bulk-input-row">
                      <input v-model.number="bulkPrices.scarves" type="number" step="500" />
                      <button @click="applyBulkCategoryPrice('Scarves', bulkPrices.scarves)">
                        Apply
                      </button>
                    </div>
                  </div>

                  <div class="bulk-field">
                    <label>All Knit Beanies (₦)</label>
                    <div class="bulk-input-row">
                      <input v-model.number="bulkPrices.beanies" type="number" step="500" />
                      <button @click="applyBulkCategoryPrice('Beanies', bulkPrices.beanies)">
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Filter + Add New Product Bar -->
              <div class="products-toolbar">
                <div class="toolbar-filters">
                  <button
                    class="admin-filter-pill"
                    :class="{ active: adminCategoryFilter === 'ALL' }"
                    @click="adminCategoryFilter = 'ALL'"
                  >
                    ALL ({{ products.length }})
                  </button>
                  <button
                    v-for="cat in categories"
                    :key="cat.id"
                    class="admin-filter-pill"
                    :class="{ active: adminCategoryFilter === cat.slug }"
                    @click="adminCategoryFilter = cat.slug"
                  >
                    {{ cat.slug }} ({{ products.filter((p) => p.category === cat.slug).length }})
                  </button>
                </div>

                <button class="admin-btn-burgundy" @click="addNewProduct">
                  + Add New Product
                </button>
              </div>

              <!-- Editable Products Grid -->
              <div class="admin-products-list">
                <div
                  v-for="prod in filteredAdminProducts"
                  :key="prod.id"
                  class="admin-product-card"
                  :class="{
                    'is-coming-soon': prod.isComingSoon,
                    'is-out-of-stock': !prod.isComingSoon && Number(prod.stockQuantity ?? 0) <= 0
                  }"
                >
                  <!-- Left: Image Upload & Preview -->
                  <div class="apc-media-col">
                    <div class="apc-img-pair">
                      <!-- Main Image -->
                      <div class="apc-img-slot">
                        <span class="slot-tag">Primary Photo</span>
                        <img :src="prod.image" :alt="prod.name" />
                        <div class="slot-actions">
                          <label class="upload-file-lbl">
                            {{ cloudinaryReady ? '☁ Upload to Cloudinary' : 'Upload Photo' }}
                            <input
                              type="file"
                              accept="image/*"
                              @change="handleProductImageUpload($event, prod, 'image')"
                            />
                          </label>
                          <button
                            type="button"
                            class="pick-lib-btn"
                            @click="openLibraryPicker(prod, 'image')"
                          >
                            Choose from Library
                          </button>
                        </div>
                      </div>

                      <!-- Hover Image -->
                      <div class="apc-img-slot">
                        <span class="slot-tag">Hover Photo</span>
                        <img :src="prod.hoverImage || prod.image" :alt="prod.name" />
                        <div class="slot-actions">
                          <label class="upload-file-lbl">
                            {{ cloudinaryReady ? '☁ Upload Hover' : 'Upload Hover' }}
                            <input
                              type="file"
                              accept="image/*"
                              @change="handleProductImageUpload($event, prod, 'hoverImage')"
                            />
                          </label>
                          <button
                            type="button"
                            class="pick-lib-btn"
                            @click="openLibraryPicker(prod, 'hoverImage')"
                          >
                            Choose from Library
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Center: Editable Fields -->
                  <div class="apc-fields-col">
                    <div class="field-row-2">
                      <div class="form-field">
                        <label>Product Title</label>
                        <input v-model="prod.name" type="text" placeholder="Full product name" />
                      </div>
                      <div class="form-field">
                        <label>Short Display Name</label>
                        <input v-model="prod.shortName" type="text" placeholder="Short name" />
                      </div>
                    </div>

                    <div class="field-row-4">
                      <div class="form-field">
                        <label>Category</label>
                        <select v-model="prod.category">
                          <option v-for="cat in categories" :key="cat.id" :value="cat.slug">
                            {{ cat.title }} ({{ cat.slug }})
                          </option>
                        </select>
                      </div>

                      <div class="form-field">
                        <label>Price (NGN ₦)</label>
                        <input
                          v-model.number="prod.priceNGN"
                          type="number"
                          step="500"
                          :disabled="prod.isComingSoon"
                        />
                      </div>

                      <div class="form-field">
                        <label>Compare Price (₦)</label>
                        <input
                          v-model.number="prod.compareAtNGN"
                          type="number"
                          step="500"
                          placeholder="Optional"
                        />
                      </div>

                      <div class="form-field">
                        <label>Badge Label</label>
                        <input v-model="prod.badge" type="text" placeholder="SIGNATURE / BESTSELLER" />
                      </div>
                    </div>

                    <div class="field-row-4">
                      <div class="form-field">
                        <label>Total Stock Qty</label>
                        <div class="stock-qty-editor">
                          <button
                            type="button"
                            class="qty-mini-btn"
                            :disabled="prod.isComingSoon || Number(prod.stockQuantity ?? 0) <= 0"
                            @click="adjustProductStock(prod, -1)"
                          >
                            −
                          </button>
                          <input
                            v-model.number="prod.stockQuantity"
                            type="number"
                            min="0"
                            step="1"
                            :disabled="prod.isComingSoon"
                            @change="normalizeSingleStock(prod)"
                          />
                          <button
                            type="button"
                            class="qty-mini-btn"
                            :disabled="prod.isComingSoon"
                            @click="adjustProductStock(prod, 1)"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div class="form-field">
                        <label>Colourway Name</label>
                        <input v-model="prod.colorName" type="text" />
                      </div>

                      <div class="form-field">
                        <label>Swatch Colour</label>
                        <div class="color-picker-wrap">
                          <input v-model="prod.colorHex" type="color" class="color-wheel" />
                          <input v-model="prod.colorHex" type="text" class="color-hex-input" />
                        </div>
                      </div>

                      <div class="form-field">
                        <label>Storefront Status</label>
                        <button
                          type="button"
                          class="status-toggle-btn"
                          :class="{
                            'coming-soon': prod.isComingSoon,
                            'sold-out': !prod.isComingSoon && Number(prod.stockQuantity ?? 0) <= 0
                          }"
                          @click="toggleComingSoon(prod)"
                        >
                          {{
                            prod.isComingSoon
                              ? '⏳ COMING SOON'
                              : Number(prod.stockQuantity ?? 0) <= 0
                              ? '✕ OUT OF STOCK (0)'
                              : `✓ IN STOCK (${prod.stockQuantity})`
                          }}
                        </button>
                      </div>
                    </div>

                    <div class="form-field">
                      <label>Description</label>
                      <textarea v-model="prod.description" rows="2"></textarea>
                    </div>

                    <div class="field-row-2">
                      <div class="form-field">
                        <label>Primary Image URL (Cloudinary or Local)</label>
                        <input v-model="prod.image" type="text" />
                      </div>
                      <div class="form-field">
                        <label>Hover Image URL (Cloudinary or Local)</label>
                        <input v-model="prod.hoverImage" type="text" />
                      </div>
                    </div>
                  </div>

                  <!-- Right: Item Actions -->
                  <div class="apc-actions-col">
                    <span class="sku-pill">{{ prod.sku }}</span>
                    <button
                      type="button"
                      class="apc-action-btn"
                      @click="duplicateProduct(prod)"
                      title="Duplicate to create a new colourway"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      class="apc-action-btn delete"
                      @click="deleteProduct(prod.id)"
                      title="Delete product"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 1B: PAID ORDERS & PAYSTACK SALES ==================== -->
            <div v-if="activeTab === 'orders'" class="admin-panel">
              <div class="bulk-price-card">
                <div class="bulk-info">
                  <span class="panel-eyebrow">PAYSTACK LIVE SALES LOG</span>
                  <h3>Paid Orders &amp; Fulfillment</h3>
                  <p>
                    Every Paystack payment automatically deducts stock and appears here with the customer's delivery details and transaction reference.
                  </p>
                </div>
                <div class="orders-kpi-row">
                  <div class="kpi-box">
                    <span>Total Revenue</span>
                    <strong>₦{{ totalRevenueNGN.toLocaleString() }}</strong>
                  </div>
                  <div class="kpi-box">
                    <span>Paid Orders</span>
                    <strong>{{ orders.length }}</strong>
                  </div>
                  <button
                    type="button"
                    class="pick-lib-btn"
                    style="padding: 0.65rem 1rem"
                    :disabled="cloudStatus.isSyncing || !sanityReadReady"
                    @click="handlePullFromSanity"
                  >
                    ↻ Refresh from Sanity
                  </button>
                </div>
              </div>

              <div v-if="orders.length === 0" class="panel-card" style="text-align: center; padding: 3rem 2rem">
                <p style="font-family: var(--font-serif); font-size: 1.6rem; margin-bottom: 0.4rem">
                  No paid Paystack orders recorded yet.
                </p>
                <p style="font-size: 0.88rem; color: var(--md-text-muted)">
                  Once you add your Paystack Public Key in the <strong>Paystack, Sanity &amp; Cloudinary</strong> tab, every completed customer checkout will appear here automatically.
                </p>
              </div>

              <div v-else class="admin-products-list">
                <div v-for="order in orders" :key="order.reference" class="order-admin-card">
                  <div class="order-head-row">
                    <div>
                      <span class="order-ref-pill">PAYSTACK REF: {{ order.reference }}</span>
                      <h4>{{ order.customerName }} • ₦{{ Math.round(order.totalNGN).toLocaleString() }}</h4>
                      <small class="order-date">{{ formatOrderDate(order.createdAt) }}</small>
                    </div>
                    <div class="order-status-controls">
                      <select
                        :value="order.fulfillmentStatus || 'Preparing'"
                        class="order-status-select"
                        @change="updateOrderFulfillmentStatus(order.reference, $event.target.value)"
                      >
                        <option value="Preparing">📦 Preparing</option>
                        <option value="Dispatched">🚚 Dispatched</option>
                        <option value="Delivered">✓ Delivered</option>
                      </select>
                      <a
                        :href="getWhatsAppCustomerLink(order)"
                        target="_blank"
                        rel="noopener"
                        class="apc-action-btn"
                      >
                        WhatsApp Buyer
                      </a>
                    </div>
                  </div>

                  <div class="order-details-grid">
                    <div>
                      <span class="slot-tag">Customer &amp; Delivery</span>
                      <p><strong>Email:</strong> {{ order.customerEmail }}</p>
                      <p><strong>Phone:</strong> {{ order.customerPhone }}</p>
                      <p><strong>Address:</strong> {{ order.deliveryAddress }}</p>
                    </div>
                    <div>
                      <span class="slot-tag">Items Paid For (Stock Deducted)</span>
                      <ul class="order-items-ul">
                        <li v-for="(item, idx) in order.items" :key="idx">
                          {{ item.name }} ({{ item.color }}) × <strong>{{ item.quantity }}</strong> — ₦{{ (item.priceNGN * item.quantity).toLocaleString() }}
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 2: CATEGORIES MANAGER ==================== -->
            <div v-if="activeTab === 'categories'" class="admin-panel">
              <div class="products-toolbar">
                <div>
                  <span class="panel-eyebrow">BOUTIQUE DEPARTMENTS &amp; COLLECTIONS</span>
                  <h3 style="font-family: var(--font-serif); font-size: 1.75rem">
                    Manage Store Categories ({{ categories.length }})
                  </h3>
                  <p style="font-size: 0.86rem; color: var(--md-text-muted)">
                    Add new product categories, update category cover images via Cloudinary, or edit category titles and badges.
                  </p>
                </div>

                <button class="admin-btn-burgundy" @click="addNewCategory">
                  + Add New Category
                </button>
              </div>

              <div class="admin-products-list">
                <div
                  v-for="(cat, cIdx) in categories"
                  :key="cat.id"
                  class="admin-product-card"
                >
                  <!-- Left: Category Cover & Hover Photos -->
                  <div class="apc-media-col">
                    <div class="apc-img-pair">
                      <div class="apc-img-slot">
                        <span class="slot-tag">Category Cover</span>
                        <img :src="cat.image" :alt="cat.title" />
                        <div class="slot-actions">
                          <label class="upload-file-lbl">
                            {{ cloudinaryReady ? '☁ Upload Cover' : 'Upload Cover' }}
                            <input
                              type="file"
                              accept="image/*"
                              @change="handleCategoryImageUpload($event, cat, 'image')"
                            />
                          </label>
                          <button
                            type="button"
                            class="pick-lib-btn"
                            @click="openLibraryPicker(cat, 'image')"
                          >
                            Library
                          </button>
                        </div>
                      </div>

                      <div class="apc-img-slot">
                        <span class="slot-tag">Hover Image</span>
                        <img :src="cat.hoverImage || cat.image" :alt="cat.title" />
                        <div class="slot-actions">
                          <label class="upload-file-lbl">
                            {{ cloudinaryReady ? '☁ Upload Hover' : 'Upload Hover' }}
                            <input
                              type="file"
                              accept="image/*"
                              @change="handleCategoryImageUpload($event, cat, 'hoverImage')"
                            />
                          </label>
                          <button
                            type="button"
                            class="pick-lib-btn"
                            @click="openLibraryPicker(cat, 'hoverImage')"
                          >
                            Library
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Center: Category Fields -->
                  <div class="apc-fields-col">
                    <div class="field-row-2">
                      <div class="form-field">
                        <label>Category Display Title</label>
                        <input v-model="cat.title" type="text" placeholder="e.g. Silk Monogram Scarves" />
                      </div>

                      <div class="form-field">
                        <label>Category Slug / Filter Key</label>
                        <input
                          :value="cat.slug"
                          type="text"
                          placeholder="e.g. Scarves"
                          @change="handleCategorySlugRename(cat, $event.target.value)"
                        />
                      </div>
                    </div>

                    <div class="field-row-2">
                      <div class="form-field">
                        <label>Category Subtitle</label>
                        <input v-model="cat.subtitle" type="text" placeholder="e.g. 5 Signature Colourways" />
                      </div>

                      <div class="form-field">
                        <label>Top Badge Tag</label>
                        <input v-model="cat.tag" type="text" placeholder="e.g. SIGNATURE ICON / BESTSELLER" />
                      </div>
                    </div>

                    <div class="form-field">
                      <label>Category Description</label>
                      <textarea v-model="cat.description" rows="2"></textarea>
                    </div>

                    <div class="field-row-2">
                      <div class="form-field">
                        <label>Cover Image URL</label>
                        <input v-model="cat.image" type="text" />
                      </div>
                      <div class="form-field">
                        <label>Hover Image URL</label>
                        <input v-model="cat.hoverImage" type="text" />
                      </div>
                    </div>
                  </div>

                  <!-- Right: Category Actions -->
                  <div class="apc-actions-col">
                    <span class="sku-pill">
                      {{ products.filter((p) => p.category === cat.slug).length }} items
                    </span>
                    <button
                      v-if="cIdx > 0"
                      type="button"
                      class="apc-action-btn"
                      @click="moveCategory(cIdx, -1)"
                    >
                      ↑ Move Up
                    </button>
                    <button
                      v-if="cIdx < categories.length - 1"
                      type="button"
                      class="apc-action-btn"
                      @click="moveCategory(cIdx, 1)"
                    >
                      ↓ Move Down
                    </button>
                    <button
                      type="button"
                      class="apc-action-btn delete"
                      @click="deleteCategory(cat)"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 3: CONTACT DETAILS & SOCIALS ==================== -->
            <div v-if="activeTab === 'contacts'" class="admin-panel">
              <div class="panel-card">
                <span class="panel-eyebrow">DIRECT CLIENT COMMUNICATION</span>
                <h3>Contact Details, WhatsApp Concierge &amp; Social Media</h3>
                <p class="panel-sub">
                  Changes made here immediately update the header announcement bar, WhatsApp order buttons, Quick View concierge links, and the site footer.
                </p>

                <div class="form-grid-2">
                  <div class="form-field">
                    <label>Local Phone Number (Displayed on buttons &amp; footer)</label>
                    <input
                      v-model="brandInfo.phone"
                      type="text"
                      placeholder="07084425748"
                      @input="syncPhoneFormats"
                    />
                    <small>Example: 07084425748</small>
                  </div>

                  <div class="form-field">
                    <label>WhatsApp International Number (Digits only, no + or spaces)</label>
                    <input
                      v-model="brandInfo.whatsappNumber"
                      type="text"
                      placeholder="2347084425748"
                    />
                    <small>Used for direct WhatsApp checkout links (e.g. 2347084425748)</small>
                  </div>

                  <div class="form-field">
                    <label>Formatted Display Phone Number</label>
                    <input
                      v-model="brandInfo.phoneFormatted"
                      type="text"
                      placeholder="+234 708 442 5748"
                    />
                    <small>Displayed in top utility bar &amp; Atelier section</small>
                  </div>

                  <div class="form-field">
                    <label>Instagram Handle</label>
                    <input
                      v-model="brandInfo.instagram"
                      type="text"
                      placeholder="@maisondemd.ng"
                    />
                  </div>

                  <div class="form-field">
                    <label>Instagram Profile URL</label>
                    <input
                      v-model="brandInfo.instagramUrl"
                      type="url"
                      placeholder="https://instagram.com/maisondemd.ng"
                    />
                  </div>

                  <div class="form-field">
                    <label>TikTok Profile URL</label>
                    <input
                      v-model="brandInfo.tiktokUrl"
                      type="url"
                      placeholder="https://tiktok.com/@maisondemd.ng"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 4: BRAND STORY, IDENTITY & BRAND IMAGES ==================== -->
            <div v-if="activeTab === 'brand'" class="admin-panel">
              <div class="panel-card">
                <span class="panel-eyebrow">MAISON DE MD IDENTITY</span>
                <h3>Brand Identity, Mission, Vision &amp; Story</h3>

                <div class="form-grid-2">
                  <div class="form-field">
                    <label>Brand Display Name</label>
                    <input v-model="brandInfo.displayName" type="text" />
                  </div>

                  <div class="form-field">
                    <label>Brand Tagline</label>
                    <input v-model="brandInfo.tagline" type="text" />
                  </div>

                  <div class="form-field">
                    <label>Industry</label>
                    <input v-model="brandInfo.industry" type="text" />
                  </div>

                  <div class="form-field">
                    <label>Brand Personality</label>
                    <input v-model="brandInfo.personality" type="text" />
                  </div>

                  <div class="form-field">
                    <label>Brand Colours Description</label>
                    <input v-model="brandInfo.colorsLabel" type="text" />
                  </div>

                  <div class="form-field">
                    <label>Story Closing Sign-Off</label>
                    <input v-model="brandInfo.closingSignoff" type="text" />
                  </div>
                </div>

                <div class="form-grid-2" style="margin-top: 1.25rem">
                  <div class="form-field">
                    <label>Our Brand Mission</label>
                    <textarea v-model="brandInfo.mission" rows="3"></textarea>
                  </div>

                  <div class="form-field">
                    <label>Our Brand Vision</label>
                    <textarea v-model="brandInfo.vision" rows="3"></textarea>
                  </div>
                </div>

                <div class="form-field" style="margin-top: 1.25rem">
                  <label>Brand Story Paragraphs</label>
                  <div class="story-paras-editor">
                    <div
                      v-for="(para, idx) in brandInfo.storyParagraphs"
                      :key="idx"
                      class="para-edit-row"
                    >
                      <span class="para-num">0{{ idx + 1 }}</span>
                      <textarea v-model="brandInfo.storyParagraphs[idx]" rows="2"></textarea>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Brand Images Editor -->
              <div class="panel-card" style="margin-top: 1.75rem">
                <span class="panel-eyebrow">OFFICIAL BRAND PHOTOGRAPHY</span>
                <h3>Brand &amp; Packaging Images</h3>

                <div class="brand-images-editor-grid">
                  <div class="brand-img-editor-card">
                    <span class="slot-tag">Monogram Logo Wall</span>
                    <img :src="brandInfo.images.logoWall" alt="Monogram Logo" />
                    <input v-model="brandInfo.images.logoWall" type="text" />
                    <label class="upload-file-lbl">
                      {{ cloudinaryReady ? '☁ Upload to Cloudinary' : 'Upload Replacement' }}
                      <input type="file" accept="image/*" @change="handleBrandImageUpload($event, 'logoWall')" />
                    </label>
                  </div>

                  <div class="brand-img-editor-card">
                    <span class="slot-tag">Official Thank You Card</span>
                    <img :src="brandInfo.images.thankYouCard" alt="Thank You Card" />
                    <input v-model="brandInfo.images.thankYouCard" type="text" />
                    <label class="upload-file-lbl">
                      {{ cloudinaryReady ? '☁ Upload to Cloudinary' : 'Upload Replacement' }}
                      <input type="file" accept="image/*" @change="handleBrandImageUpload($event, 'thankYouCard')" />
                    </label>
                  </div>

                  <div class="brand-img-editor-card">
                    <span class="slot-tag">Luxury Packaging &amp; Gift Bag</span>
                    <img :src="brandInfo.images.packagingBag" alt="Luxury Packaging" />
                    <input v-model="brandInfo.images.packagingBag" type="text" />
                    <label class="upload-file-lbl">
                      {{ cloudinaryReady ? '☁ Upload to Cloudinary' : 'Upload Replacement' }}
                      <input type="file" accept="image/*" @change="handleBrandImageUpload($event, 'packagingBag')" />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 5: CLOUDINARY IMAGE LIBRARY & MULTI-UPLOADER ==================== -->
            <div v-if="activeTab === 'media'" class="admin-panel">
              <div class="panel-card">
                <div class="media-upload-dropzone">
                  <span class="panel-eyebrow">
                    {{ cloudinaryReady ? '☁ CLOUDINARY CDN DIRECT UPLOAD ACTIVE' : 'ADD NEW SINGLE HAIR BAND & BEANIE PHOTOS' }}
                  </span>
                  <h3>Upload New Product or Category Images</h3>
                  <p v-if="cloudinaryReady">
                    Connected to Cloudinary (<strong>{{ cloudConfig.cloudinaryCloudName }}</strong>). Uploaded photos are automatically optimized with <code>f_auto,q_auto</code> and stored in folder <code>{{ cloudConfig.cloudinaryFolder }}</code>.
                  </p>
                  <p v-else>
                    Select one or more photos from your computer or phone. (Connect Cloudinary in the <strong>Sanity.io &amp; Cloudinary</strong> tab to host images on Cloudinary CDN, or upload immediately using Local Server storage).
                  </p>
                  <label class="admin-btn-burgundy upload-hero-btn">
                    {{ cloudStatus.isUploading ? 'Uploading...' : '+ Choose Images to Upload' }}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      :disabled="cloudStatus.isUploading"
                      @change="handleMultiLibraryUpload"
                    />
                  </label>
                  <p v-if="uploadStatusMsg" class="upload-status-msg">{{ uploadStatusMsg }}</p>
                </div>

                <h4 class="library-section-title">All Available Boutique &amp; Uploaded Images ({{ allLibraryImages.length }})</h4>
                <div class="media-library-grid">
                  <div
                    v-for="(img, idx) in allLibraryImages"
                    :key="idx"
                    class="media-lib-tile"
                  >
                    <div class="media-thumb-box">
                      <img :src="img.url" :alt="img.label" loading="lazy" />
                      <span class="media-group-tag">{{ img.group }}</span>
                    </div>
                    <div class="media-tile-foot">
                      <strong>{{ img.label }}</strong>
                      <code>{{ img.url.startsWith('data:') ? 'Inline Image Data' : img.url }}</code>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ==================== TAB 6: PAYSTACK, SANITY.IO & CLOUDINARY ==================== -->
            <div v-if="activeTab === 'cloud'" class="admin-panel">
              <!-- PAYSTACK PAYMENTS CONFIGURATION CARD (FULL WIDTH PRIORITY) -->
              <div class="panel-card" style="margin-bottom: 1.5rem; border-left: 4px solid var(--md-burgundy)">
                <div class="cloud-card-head">
                  <div>
                    <span class="panel-eyebrow">DIRECT CHECKOUT &amp; PAYMENTS</span>
                    <h3>Paystack Payment Gateway</h3>
                  </div>
                  <span
                    class="cloud-badge"
                    :class="paystackMode === 'live' ? 'ok' : paystackMode === 'test' ? 'info' : 'warn'"
                  >
                    {{
                      paystackMode === 'live'
                        ? '✓ Live Payments Active'
                        : paystackMode === 'test'
                        ? '✓ Test Mode Active'
                        : 'Public Key Required'
                    }}
                  </span>
                </div>

                <p class="panel-sub">
                  Every checkout payment goes straight into your Paystack account. When a payment succeeds, the website automatically subtracts 1 (or the purchased quantity) from that product's stock until it reaches 0 (Out of Stock), so shoppers never pay for unavailable goods.
                </p>

                <div class="form-grid-2">
                  <div class="form-field">
                    <label>Paystack Public Key (pk_live_... or pk_test_...)</label>
                    <input
                      v-model="brandInfo.paystackPublicKey"
                      type="text"
                      placeholder="pk_live_xxxxxxxxxxxxxxxxxxxxxxxx"
                      @input="cloudConfig.paystackPublicKey = brandInfo.paystackPublicKey"
                    />
                    <small>
                      Find this in <strong>dashboard.paystack.com → Settings → API Keys &amp; Webhooks</strong>. Use your <strong>Public Key</strong> only (never paste your Secret Key here). Saved directly to Sanity so all customers automatically check out with your key.
                    </small>
                  </div>

                  <div class="form-field">
                    <label>Flat Delivery Fee (NGN ₦ — Set 0 for Free Delivery)</label>
                    <input
                      v-model.number="brandInfo.deliveryFeeNGN"
                      type="number"
                      min="0"
                      step="500"
                      placeholder="0"
                    />
                    <small>
                      Added automatically to customer totals at Paystack checkout. Set to <code>0</code> for complimentary delivery.
                    </small>
                  </div>
                </div>
              </div>

              <div class="cloud-grid-2">
                <!-- 1. CLOUDINARY CONFIGURATION CARD -->
                <div class="panel-card">
                  <div class="cloud-card-head">
                    <div>
                      <span class="panel-eyebrow">IMAGE HOSTING &amp; CDN</span>
                      <h3>Cloudinary Image Storage</h3>
                    </div>
                    <span class="cloud-badge" :class="cloudinaryReady ? 'ok' : 'warn'">
                      {{ cloudinaryReady ? '✓ Connected' : 'Local Fallback' }}
                    </span>
                  </div>

                  <p class="panel-sub">
                    Every product, category, or brand photo uploaded in this dashboard will automatically upload to your Cloudinary account and return an optimized <code>f_auto,q_auto</code> CDN link.
                  </p>

                  <div class="apc-fields-col">
                    <div class="form-field">
                      <label>Cloudinary Cloud Name</label>
                      <input
                        v-model="cloudConfig.cloudinaryCloudName"
                        type="text"
                        placeholder="e.g. dxyz12345"
                      />
                      <small>Found on your Cloudinary Dashboard (console.cloudinary.com)</small>
                    </div>

                    <div class="form-field">
                      <label>Unsigned Upload Preset Name</label>
                      <input
                        v-model="cloudConfig.cloudinaryUploadPreset"
                        type="text"
                        placeholder="e.g. maison_de_md_unsigned"
                      />
                      <small>
                        In Cloudinary Settings → Upload → Upload Presets → Add Upload Preset (set Signing Mode to <strong>Unsigned</strong>).
                      </small>
                    </div>

                    <div class="form-field">
                      <label>Cloudinary Folder Name</label>
                      <input
                        v-model="cloudConfig.cloudinaryFolder"
                        type="text"
                        placeholder="maison-de-md"
                      />
                    </div>

                    <div class="cloud-actions-row">
                      <label class="admin-btn-burgundy" style="cursor: pointer">
                        {{ cloudStatus.isUploading ? 'Testing Upload...' : '✦ Test Cloudinary Image Upload' }}
                        <input
                          type="file"
                          accept="image/*"
                          style="display: none"
                          @change="handleTestCloudinaryUpload"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <!-- 2. SANITY.IO CONFIGURATION CARD -->
                <div class="panel-card">
                  <div class="cloud-card-head">
                    <div>
                      <span class="panel-eyebrow">HEADLESS E-COMMERCE CMS</span>
                      <h3>Sanity.io Content Lake Backend</h3>
                    </div>
                    <span class="cloud-badge" :class="sanityWriteReady ? 'ok' : sanityReadReady ? 'info' : 'warn'">
                      {{
                        sanityWriteReady
                          ? '✓ Read & Write Active'
                          : sanityReadReady
                          ? 'Read-Only'
                          : 'Local Mode'
                      }}
                    </span>
                  </div>

                  <p class="panel-sub">
                    Sync all products, prices, categories, and contact details directly to your Sanity.io dataset. Any edits made in the dashboard automatically mutate your Sanity Content Lake.
                  </p>

                  <div class="apc-fields-col">
                    <div class="field-row-2">
                      <div class="form-field">
                        <label>Sanity Project ID</label>
                        <input
                          v-model="cloudConfig.sanityProjectId"
                          type="text"
                          placeholder="e.g. ab12cd34"
                        />
                      </div>

                      <div class="form-field">
                        <label>Dataset Name</label>
                        <input
                          v-model="cloudConfig.sanityDataset"
                          type="text"
                          placeholder="production"
                        />
                      </div>
                    </div>

                    <div class="form-field">
                      <label>Sanity API Write Token (Editor Token)</label>
                      <input
                        v-model="cloudConfig.sanityToken"
                        type="password"
                        placeholder="sk..."
                      />
                      <small>
                        In <strong>sanity.io/manage</strong> → select your project → <strong>API</strong> → add <code>http://localhost:5173</code> to <strong>CORS Origins</strong> (check "Allow credentials"), then create an <strong>Editor Token</strong> under <strong>Tokens</strong>.
                      </small>
                    </div>

                    <div class="cloud-actions-row">
                      <button
                        type="button"
                        class="admin-btn-burgundy"
                        :disabled="cloudStatus.isSyncing || !sanityWriteReady"
                        @click="handlePushToSanity"
                      >
                        {{ cloudStatus.isSyncing ? 'Syncing with Sanity...' : '☁ Push / Seed Current Catalog to Sanity.io' }}
                      </button>

                      <button
                        type="button"
                        class="pick-lib-btn"
                        style="padding: 0.7rem 1.1rem"
                        :disabled="cloudStatus.isSyncing || !sanityReadReady"
                        @click="handlePullFromSanity"
                      >
                        ↓ Pull Latest from Sanity.io
                      </button>
                    </div>

                    <p v-if="cloudStatus.lastSanitySyncAt" class="cloud-sync-ok">
                      ✓ Last synced with Sanity.io at {{ cloudStatus.lastSanitySyncAt }}
                    </p>
                    <p v-if="cloudStatus.lastError" class="cloud-sync-err">
                      ⚠ {{ cloudStatus.lastError }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- Sanity Studio Schema Reference Box -->
              <div class="panel-card" style="margin-top: 1.5rem">
                <span class="panel-eyebrow">DEVELOPER &amp; ENVIRONMENT SETUP</span>
                <h3>Ready-to-Use Sanity Schemas &amp; <code>.env</code> Support</h3>
                <p style="font-size: 0.88rem; color: var(--md-text-muted); margin-top: 0.35rem">
                  We have also generated <code>sanity-schemas/index.js</code> (defining <code>maisonProduct</code>, <code>maisonCategory</code>, and <code>maisonBrandSettings</code>) and <code>.env.example</code> in your project root so you can optionally set <code>VITE_SANITY_PROJECT_ID</code>, <code>VITE_SANITY_TOKEN</code>, <code>VITE_CLOUDINARY_CLOUD_NAME</code>, and <code>VITE_CLOUDINARY_UPLOAD_PRESET</code> in a <code>.env</code> file.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <!-- Library Image Picker Sub-Modal -->
      <div v-if="pickerTarget" class="library-picker-modal" @click.self="pickerTarget = null">
        <div class="picker-dialog">
          <div class="picker-head">
            <h4>
              Choose Image for "{{ pickerTarget.item.shortName || pickerTarget.item.title }}" ({{ pickerTarget.field }})
            </h4>
            <button @click="pickerTarget = null">✕</button>
          </div>
          <div class="picker-grid">
            <button
              v-for="(img, idx) in allLibraryImages"
              :key="idx"
              class="picker-item"
              @click="selectLibraryImage(img.url)"
            >
              <img :src="img.url" :alt="img.label" />
              <span>{{ img.label }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import MonogramLogo from './MonogramLogo.vue'
import { useStore, builtInImageLibrary } from '../data/useStore.js'

defineProps({
  isOpen: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'notify'])

const {
  state,
  brandInfo,
  products,
  categories,
  orders,
  uploadedMedia,
  cloudConfig,
  cloudStatus,
  cloudinaryReady,
  sanityReadReady,
  sanityWriteReady,
  paystackMode,
  paystackReady,
  updateOrderFulfillmentStatus,
  persistStore,
  pullFromSanity,
  pushToSanity,
  removeProductById,
  removeCategoryById,
  resetStoreToDefaults,
  uploadImageFile
} = useStore()

const activeTab = ref('products')
const adminCategoryFilter = ref('ALL')
const pickerTarget = ref(null)
const uploadStatusMsg = ref('')

// Admin Authentication State
const ADMIN_AUTH_SESSION_KEY = 'maison_de_md_admin_unlocked'
const EXPECTED_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'maisondemd2026'
const isAuthenticated = ref(sessionStorage.getItem(ADMIN_AUTH_SESSION_KEY) === 'true')
const passwordInput = ref('')
const loginError = ref('')

const handleLoginSubmit = () => {
  if (passwordInput.value.trim() === EXPECTED_PASSWORD) {
    isAuthenticated.value = true
    loginError.value = ''
    passwordInput.value = ''
    sessionStorage.setItem(ADMIN_AUTH_SESSION_KEY, 'true')
  } else {
    loginError.value = 'Incorrect Atelier Admin password. Please try again.'
  }
}

const handleLogout = () => {
  isAuthenticated.value = false
  sessionStorage.removeItem(ADMIN_AUTH_SESSION_KEY)
  emit('close')
}

const bulkPrices = reactive({
  hairbands: 4000,
  scarves: 10000,
  beanies: 8000
})

const allLibraryImages = computed(() => [...uploadedMedia, ...builtInImageLibrary])

const filteredAdminProducts = computed(() => {
  if (adminCategoryFilter.value === 'ALL') return products
  return products.filter((p) => p.category === adminCategoryFilter.value)
})

const totalStockUnits = computed(() =>
  products
    .filter((p) => !p.isComingSoon)
    .reduce((sum, p) => sum + Math.max(0, Number(p.stockQuantity ?? 0)), 0)
)

const outOfStockCount = computed(
  () => products.filter((p) => !p.isComingSoon && Number(p.stockQuantity ?? 0) <= 0).length
)

const totalRevenueNGN = computed(() =>
  orders.reduce((sum, o) => sum + Math.round(Number(o.totalNGN || 0)), 0)
)

const adjustProductStock = (prod, delta) => {
  const curr = Math.max(0, Math.floor(Number(prod.stockQuantity ?? 0)))
  prod.stockQuantity = Math.max(0, curr + delta)
  persistStore()
}

const normalizeSingleStock = (prod) => {
  const val = Number(prod.stockQuantity)
  prod.stockQuantity = Number.isNaN(val) || val < 0 ? 0 : Math.floor(val)
  persistStore()
}

const formatOrderDate = (iso) => {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString()
  } catch (e) {
    return iso
  }
}

const getWhatsAppCustomerLink = (order) => {
  const raw = String(order.customerPhone || '').replace(/\D/g, '')
  const intl = raw.startsWith('0') && raw.length === 11 ? `234${raw.slice(1)}` : raw
  const msg = `Hello ${order.customerName}! ♥ Thank you for your Maison de MD order (${order.reference}). Your order status is now: ${order.fulfillmentStatus || 'Preparing'}. Style Beyond Seasons.`
  return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`
}

const applyBulkCategoryPrice = (categoryName, newPrice) => {
  if (!newPrice || newPrice < 0) return
  products.forEach((p) => {
    if (p.category === categoryName && !p.sku.includes('SET')) {
      p.priceNGN = Number(newPrice)
    }
    if (categoryName === 'Hair Bands' && p.id === 'md-hairband-collector-set') {
      p.priceNGN = Number(newPrice) * 5
    }
    if (categoryName === 'Beanies' && p.id === 'md-beanie-quartet') {
      p.priceNGN = Number(newPrice) * 4
    }
  })
  persistStore()
  emit('notify', `Updated all ${categoryName} to ₦${Number(newPrice).toLocaleString()}`)
}

const toggleComingSoon = (prod) => {
  prod.isComingSoon = !prod.isComingSoon
  if (prod.isComingSoon) {
    prod.badge = 'COMING SOON'
  } else {
    if (prod.badge === 'COMING SOON') prod.badge = 'NEW ARRIVAL'
    if (!prod.priceNGN || prod.priceNGN === 0) prod.priceNGN = 10000
    if (!prod.stockQuantity || prod.stockQuantity <= 0) prod.stockQuantity = 10
  }
  persistStore()
}

const handleProductImageUpload = async (event, prod, field) => {
  const file = event.target.files?.[0]
  if (!file) return
  try {
    const { url, provider } = await uploadImageFile(file)
    prod[field] = url
    persistStore()
    emit('notify', `Uploaded ${field === 'image' ? 'Primary' : 'Hover'} photo via ${provider}`)
  } catch (err) {
    emit('notify', `Upload error: ${err.message}`)
  }
}

const handleCategoryImageUpload = async (event, cat, field) => {
  const file = event.target.files?.[0]
  if (!file) return
  try {
    const { url, provider } = await uploadImageFile(file)
    cat[field] = url
    persistStore()
    emit('notify', `Updated category photo for "${cat.title}" via ${provider}`)
  } catch (err) {
    emit('notify', `Upload error: ${err.message}`)
  }
}

const handleBrandImageUpload = async (event, key) => {
  const file = event.target.files?.[0]
  if (!file) return
  try {
    const { url, provider } = await uploadImageFile(file)
    brandInfo.images[key] = url
    persistStore()
    emit('notify', `Updated official brand photo via ${provider}`)
  } catch (err) {
    emit('notify', `Upload error: ${err.message}`)
  }
}

const handleMultiLibraryUpload = async (event) => {
  const files = Array.from(event.target.files || [])
  if (!files.length) return
  uploadStatusMsg.value = `Uploading ${files.length} image(s)...`
  try {
    let lastProvider = 'Storage'
    for (const file of files) {
      const res = await uploadImageFile(file)
      lastProvider = res.provider
    }
    persistStore()
    uploadStatusMsg.value = `✓ Uploaded ${files.length} image(s) to ${lastProvider}!`
    emit('notify', `Uploaded ${files.length} new image(s) to ${lastProvider}`)
  } catch (err) {
    uploadStatusMsg.value = `⚠ Upload failed: ${err.message}`
  }
}

const handleTestCloudinaryUpload = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  try {
    const { url, provider } = await uploadImageFile(file)
    emit('notify', `✓ Uploaded to ${provider}: ${url.slice(0, 48)}...`)
  } catch (err) {
    emit('notify', `Cloudinary Error: ${err.message}`)
  }
}

const handlePushToSanity = async () => {
  try {
    await pushToSanity()
    emit('notify', '✓ Successfully synced all Products, Categories & Settings to Sanity.io!')
  } catch (err) {
    emit('notify', `Sanity Error: ${err.message}`)
  }
}

const handlePullFromSanity = async () => {
  const ok = await pullFromSanity()
  if (ok) {
    emit('notify', '✓ Pulled latest catalog from Sanity.io!')
  } else {
    emit('notify', 'No remote documents found in Sanity dataset yet — click Push/Seed first.')
  }
}

const openLibraryPicker = (item, field) => {
  pickerTarget.value = { item, field }
}

const selectLibraryImage = (url) => {
  if (pickerTarget.value) {
    pickerTarget.value.item[pickerTarget.value.field] = url
    pickerTarget.value = null
    persistStore()
  }
}

const addNewProduct = () => {
  const defaultCat =
    adminCategoryFilter.value === 'ALL'
      ? categories[0]?.slug || 'Hair Bands'
      : adminCategoryFilter.value
  const defaultPrice =
    defaultCat === 'Hair Bands' ? 4000 : defaultCat === 'Beanies' ? 8000 : 10000

  const newProd = {
    id: `md-custom-${Date.now()}`,
    sku: `MD-NEW-${products.length + 1}`,
    name: `New Maison de MD ${defaultCat} — Signature Edition`,
    shortName: `New ${defaultCat}`,
    category: defaultCat,
    priceNGN: defaultPrice,
    stockQuantity: 10,
    compareAtNGN: null,
    isComingSoon: false,
    badge: 'NEW ARRIVAL',
    isNew: true,
    isFeatured: true,
    rating: 5.0,
    reviewsCount: 12,
    colorName: 'Signature Shade',
    colorHex: '#5C0F24',
    image:
      defaultCat === 'Hair Bands'
        ? '/images/products/hairbands-flatlay.jpg'
        : defaultCat === 'Beanies'
        ? '/images/products/beanie-blush-swirl.jpg'
        : '/images/products/scarf-burgundy.jpg',
    hoverImage: '/images/editorial/crimson-hairband-duo.jpg',
    gallery: [],
    dimensions: 'One Size — Luxury Fit',
    material: 'Maison de MD Curated Craftsmanship',
    description:
      'Thoughtfully selected and beautifully curated piece designed to elevate your everyday appearance.',
    stylingNotes: 'Style effortlessly across every season.',
    variants: []
  }
  products.unshift(newProd)
  persistStore()
  emit('notify', 'Added new product — upload its photo and edit details!')
}

const duplicateProduct = (prod) => {
  const copy = JSON.parse(JSON.stringify(prod))
  copy.id = `${prod.id}-copy-${Date.now()}`
  copy.sku = `${prod.sku}-B`
  copy.name = `${prod.name} (New Colourway)`
  copy.shortName = `${prod.shortName} (Copy)`
  products.unshift(copy)
  persistStore()
  emit('notify', `Duplicated "${prod.shortName}"`)
}

const deleteProduct = async (id) => {
  const prod = products.find((p) => p.id === id)
  if (!prod) return
  const removedName = prod.shortName
  await removeProductById(id)
  emit('notify', `Removed "${removedName}"`)
}

/* ==================== CATEGORIES CRUD ==================== */
const addNewCategory = () => {
  const newSlug = `New Collection ${categories.length + 1}`
  categories.push({
    id: `cat-${Date.now()}`,
    slug: newSlug,
    title: newSlug,
    subtitle: 'Curated Luxury Edit',
    description: 'Thoughtfully selected pieces crafted for understated luxury and timeless elegance.',
    image: '/images/editorial/burgundy-scarf-portrait.jpg',
    hoverImage: '/images/products/scarf-burgundy.jpg',
    count: 0,
    tag: 'NEW SEASON'
  })
  persistStore()
  emit('notify', `Created new category "${newSlug}"`)
}

const handleCategorySlugRename = (cat, rawNewSlug) => {
  const newSlug = rawNewSlug.trim()
  if (!newSlug || newSlug === cat.slug) return
  const oldSlug = cat.slug
  cat.slug = newSlug
  // Keep all products assigned to oldSlug linked to newSlug
  products.forEach((p) => {
    if (p.category === oldSlug) {
      p.category = newSlug
    }
  })
  persistStore()
  emit('notify', `Renamed category "${oldSlug}" → "${newSlug}" across all products`)
}

const moveCategory = (index, delta) => {
  const target = index + delta
  if (target < 0 || target >= categories.length) return
  const temp = categories[index]
  categories.splice(index, 1)
  categories.splice(target, 0, temp)
  persistStore()
}

const deleteCategory = async (cat) => {
  if (categories.length <= 1) {
    emit('notify', 'At least one category must remain in the store.')
    return
  }
  await removeCategoryById(cat.id)
  emit('notify', `Deleted category "${cat.title}"`)
}

const syncPhoneFormats = () => {
  const cleaned = brandInfo.phone.replace(/\D/g, '')
  if (cleaned.startsWith('0') && cleaned.length === 11) {
    brandInfo.whatsappNumber = `234${cleaned.slice(1)}`
    brandInfo.phoneFormatted = `+234 ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`
  }
}

const handleManualSave = () => {
  persistStore({ syncCloud: true })
  emit('notify', 'All changes saved!')
  emit('close')
}

const exportBackupJson = () => {
  const dataStr =
    'data:text/json;charset=utf-8,' +
    encodeURIComponent(
      JSON.stringify(
        {
          brandInfo,
          categories,
          products
        },
        null,
        2
      )
    )
  const dlAnchor = document.createElement('a')
  dlAnchor.setAttribute('href', dataStr)
  dlAnchor.setAttribute('download', 'maison-de-md-store-backup.json')
  dlAnchor.click()
}
</script>

<style scoped>
.admin-overlay {
  position: fixed;
  inset: 0;
  background: rgba(18, 6, 11, 0.85);
  backdrop-filter: blur(10px);
  z-index: 500;
  display: flex;
  flex-direction: column;
}

/* Login Screen Styles */
.admin-login-screen {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.admin-login-card {
  background: var(--md-white);
  border: 1px solid var(--md-border);
  max-width: 460px;
  width: 100%;
  padding: 2.75rem 2.5rem;
  box-shadow: var(--shadow-elevated);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.login-eyebrow {
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--md-burgundy);
  margin-top: 0.5rem;
}

.admin-login-card h2 {
  font-family: var(--font-serif);
  font-size: 2rem;
  font-weight: 500;
  color: var(--md-charcoal);
}

.login-sub {
  font-size: 0.86rem;
  color: var(--md-text-muted);
  line-height: 1.6;
  margin-bottom: 0.5rem;
}

.login-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  text-align: left;
}

.login-error {
  font-size: 0.78rem;
  color: #dc2626;
  font-weight: 500;
  text-align: center;
}

.admin-shell {
  width: 100%;
  height: 100vh;
  background: #f8f5f6;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Top Bar */
.admin-topbar {
  background: #24060f;
  color: var(--md-white);
  padding: 0.9rem 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  border-bottom: 1px solid rgba(243, 209, 220, 0.2);
}

.admin-brand-left {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.admin-eyebrow {
  font-size: 0.62rem;
  letter-spacing: 0.22em;
  color: var(--md-blush);
  display: block;
}

.admin-title-block h2 {
  font-family: var(--font-serif);
  font-size: 1.55rem;
  font-weight: 400;
}

.admin-topbar-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.cloud-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.38rem 0.75rem;
  border-radius: 999px;
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.cloud-status-pill .status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fbbf24;
}

.cloud-status-pill.connected {
  background: rgba(34, 197, 94, 0.16);
  border-color: rgba(74, 222, 128, 0.45);
  color: #bbf7d0;
}

.cloud-status-pill.connected .status-dot {
  background: #4ade80;
}

.save-indicator {
  font-size: 0.72rem;
  color: var(--md-blush);
  margin: 0 0.25rem;
}

.admin-btn-primary {
  background: var(--md-blush);
  color: var(--md-burgundy-dark);
  padding: 0.65rem 1.35rem;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  transition: all 0.2s ease;
}

.admin-btn-primary:hover {
  background: var(--md-white);
}

.admin-btn-secondary {
  border: 1px solid rgba(255, 255, 255, 0.28);
  color: var(--md-white);
  padding: 0.6rem 1rem;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.admin-btn-burgundy {
  background: var(--md-burgundy);
  color: var(--md-white);
  padding: 0.75rem 1.35rem;
  font-size: 0.74rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.admin-btn-burgundy:hover {
  background: var(--md-burgundy-dark);
}

.admin-btn-burgundy:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Workspace Layout */
.admin-workspace {
  flex: 1;
  display: grid;
  grid-template-columns: 280px 1fr;
  overflow: hidden;
}

.admin-sidebar {
  background: var(--md-white);
  border-right: 1px solid var(--md-border);
  padding: 1.25rem 1rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow-y: auto;
}

.admin-nav {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.admin-tab-btn {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  text-align: left;
  padding: 0.85rem 0.95rem;
  border: 1px solid transparent;
  transition: all 0.2s ease;
}

.admin-tab-btn:hover {
  background: var(--md-blush-light);
}

.admin-tab-btn.active {
  background: var(--md-burgundy);
  color: var(--md-white);
}

.tab-icon {
  font-size: 1.05rem;
  line-height: 1.2;
}

.admin-tab-btn strong {
  display: block;
  font-size: 0.84rem;
  letter-spacing: 0.04em;
}

.admin-tab-btn small {
  font-size: 0.7rem;
  opacity: 0.75;
}

.sidebar-summary-card {
  background: var(--md-blush-light);
  border: 1px solid var(--md-border);
  padding: 1rem;
  font-size: 0.78rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.sidebar-summary-card h4 {
  font-family: var(--font-serif);
  font-size: 1.1rem;
  color: var(--md-burgundy);
  margin-bottom: 0.2rem;
}

.sum-row {
  display: flex;
  justify-content: space-between;
}

/* Content Area */
.admin-content {
  overflow-y: auto;
  padding: 2rem 2.5rem 4rem;
}

.panel-eyebrow {
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--md-burgundy);
  display: block;
  margin-bottom: 0.25rem;
}

/* Bulk Price Card */
.bulk-price-card {
  background: var(--md-white);
  border: 1px solid var(--md-border);
  border-left: 4px solid var(--md-burgundy);
  padding: 1.5rem 1.75rem;
  margin-bottom: 1.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1.5rem;
  box-shadow: var(--shadow-soft);
}

.bulk-info h3 {
  font-family: var(--font-serif);
  font-size: 1.55rem;
  font-weight: 500;
}

.bulk-info p {
  font-size: 0.84rem;
  color: var(--md-text-muted);
}

.bulk-controls-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.bulk-field label {
  display: block;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 0.3rem;
  color: var(--md-text-muted);
}

.bulk-input-row {
  display: flex;
}

.bulk-input-row input {
  width: 110px;
  padding: 0.45rem 0.65rem;
  border: 1px solid var(--md-border);
  font-weight: 600;
}

.bulk-input-row button {
  background: var(--md-burgundy);
  color: var(--md-white);
  padding: 0 0.85rem;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

/* Toolbar */
.products-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.toolbar-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.admin-filter-pill {
  padding: 0.5rem 1rem;
  background: var(--md-white);
  border: 1px solid var(--md-border);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.admin-filter-pill.active {
  background: var(--md-charcoal);
  color: var(--md-white);
  border-color: var(--md-charcoal);
}

/* Product & Category Editor Rows */
.admin-products-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.admin-product-card {
  background: var(--md-white);
  border: 1px solid var(--md-border);
  padding: 1.35rem;
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr) 105px;
  gap: 1.25rem;
  align-items: start;
  box-shadow: var(--shadow-soft);
  width: 100%;
  max-width: 100%;
  overflow: hidden;
}

.admin-product-card.is-coming-soon {
  border-left: 4px solid #c6a365;
  background: #fffdf9;
}

.admin-product-card.is-out-of-stock {
  border-left: 4px solid #dc2626;
  background: #fffafa;
}

.stock-qty-editor {
  display: flex;
  align-items: stretch;
  width: 100%;
  min-width: 0;
}

.stock-qty-editor input {
  text-align: center;
  font-weight: 700;
  border-left: none !important;
  border-right: none !important;
}

.qty-mini-btn {
  width: 32px;
  flex-shrink: 0;
  border: 1px solid var(--md-border);
  background: var(--md-ivory);
  color: var(--md-burgundy);
  font-weight: 700;
  font-size: 1rem;
}

.qty-mini-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.status-toggle-btn.sold-out {
  border-color: #b91c1c;
  background: #fef2f2;
  color: #b91c1c;
}

/* Orders & Sales Tab */
.orders-kpi-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.kpi-box {
  background: var(--md-blush-light);
  border: 1px solid var(--md-border);
  padding: 0.65rem 1.1rem;
  display: flex;
  flex-direction: column;
}

.kpi-box span {
  font-size: 0.64rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.kpi-box strong {
  font-family: var(--font-serif);
  font-size: 1.45rem;
  color: var(--md-burgundy);
}

.order-admin-card {
  background: var(--md-white);
  border: 1px solid var(--md-border);
  border-left: 4px solid #166534;
  padding: 1.35rem 1.5rem;
  box-shadow: var(--shadow-soft);
}

.order-head-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--md-border);
  margin-bottom: 1rem;
}

.order-ref-pill {
  display: inline-block;
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: #166534;
  background: #dcfce7;
  padding: 0.2rem 0.55rem;
  margin-bottom: 0.35rem;
}

.order-head-row h4 {
  font-family: var(--font-serif);
  font-size: 1.4rem;
  font-weight: 600;
}

.order-date {
  font-size: 0.74rem;
  color: var(--md-text-muted);
}

.order-status-controls {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.order-status-select {
  padding: 0.45rem 0.7rem;
  border: 1px solid var(--md-border);
  background: var(--md-ivory);
  font-size: 0.78rem;
  font-weight: 600;
}

.order-details-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  gap: 1.25rem;
  font-size: 0.84rem;
}

.order-details-grid p {
  margin-top: 0.25rem;
}

.order-items-ul {
  list-style: none;
  margin-top: 0.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.apc-media-col,
.apc-fields-col,
.apc-actions-col {
  min-width: 0;
  max-width: 100%;
}

.apc-img-pair {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 0.6rem;
  align-items: start;
}

.apc-img-slot {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.slot-tag {
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--md-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
}

.apc-img-slot img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  border: 1px solid var(--md-border);
  background: var(--md-ivory);
}

.slot-actions {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.upload-file-lbl {
  background: var(--md-burgundy);
  color: var(--md-white);
  font-size: 0.6rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-align: center;
  padding: 0.38rem 0.25rem;
  cursor: pointer;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.upload-file-lbl input {
  display: none;
}

.pick-lib-btn {
  border: 1px solid var(--md-border);
  background: var(--md-ivory);
  font-size: 0.6rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0.32rem 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Form Fields */
.apc-fields-col {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  min-width: 0;
}

.field-row-2 {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 0.85rem;
  align-items: end;
}

.field-row-3 {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 0.85rem;
  align-items: end;
}

.field-row-4 {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.85fr) minmax(0, 0.9fr) minmax(0, 0.95fr);
  gap: 0.85rem;
  align-items: end;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
  min-width: 0;
  width: 100%;
}

.form-field label {
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--md-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.form-field input,
.form-field select,
.form-field textarea {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
  padding: 0.52rem 0.65rem;
  border: 1px solid var(--md-border);
  background: var(--md-white);
  font-size: 0.84rem;
  outline: none;
}

.form-field input:focus,
.form-field select:focus,
.form-field textarea:focus {
  border-color: var(--md-burgundy);
}

.form-field small {
  font-size: 0.72rem;
  color: var(--md-text-muted);
  line-height: 1.45;
}

.color-picker-wrap {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
  width: 100%;
}

.color-wheel {
  width: 36px !important;
  min-width: 36px !important;
  flex-shrink: 0;
  height: 35px;
  padding: 2px !important;
  cursor: pointer;
}

.color-hex-input {
  flex: 1;
  min-width: 0 !important;
}

.status-toggle-btn {
  width: 100%;
  box-sizing: border-box;
  padding: 0.52rem 0.65rem;
  font-size: 0.72rem;
  font-weight: 600;
  border: 1px solid #166534;
  background: #dcfce7;
  color: #166534;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.status-toggle-btn.coming-soon {
  border-color: #92400e;
  background: #fef3c7;
  color: #92400e;
}

.apc-actions-col {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: stretch;
}

.sku-pill {
  font-size: 0.65rem;
  letter-spacing: 0.12em;
  text-align: center;
  padding: 0.3rem;
  background: var(--md-ivory);
  color: var(--md-text-muted);
}

.apc-action-btn {
  padding: 0.45rem;
  border: 1px solid var(--md-border);
  font-size: 0.72rem;
  background: var(--md-white);
}

.apc-action-btn:hover {
  border-color: var(--md-burgundy);
  color: var(--md-burgundy);
}

.apc-action-btn.delete:hover {
  background: #fee2e2;
  border-color: #dc2626;
  color: #dc2626;
}

/* Panel Cards (Contacts, Brand, Media, Cloud) */
.panel-card {
  background: var(--md-white);
  border: 1px solid var(--md-border);
  padding: 2rem;
  box-shadow: var(--shadow-soft);
}

.panel-card h3 {
  font-family: var(--font-serif);
  font-size: 1.85rem;
  font-weight: 500;
  margin-bottom: 0.4rem;
}

.panel-sub {
  font-size: 0.88rem;
  color: var(--md-text-muted);
  margin-bottom: 1.5rem;
  line-height: 1.6;
}

.form-grid-2,
.cloud-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.cloud-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.cloud-badge {
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
}

.cloud-badge.ok {
  background: #dcfce7;
  color: #166534;
}

.cloud-badge.info {
  background: #dbeafe;
  color: #1e40af;
}

.cloud-badge.warn {
  background: #fef3c7;
  color: #92400e;
}

.cloud-actions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.cloud-sync-ok {
  font-size: 0.8rem;
  color: #166534;
  font-weight: 500;
}

.cloud-sync-err {
  font-size: 0.8rem;
  color: #dc2626;
  font-weight: 500;
}

.story-paras-editor {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.para-edit-row {
  display: grid;
  grid-template-columns: 36px 1fr;
  gap: 0.65rem;
  align-items: center;
}

.para-num {
  font-family: var(--font-serif);
  font-weight: 600;
  color: var(--md-burgundy);
}

.brand-images-editor-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  margin-top: 1.25rem;
}

.brand-img-editor-card {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem;
  border: 1px solid var(--md-border);
  background: var(--md-ivory);
}

.brand-img-editor-card img {
  width: 100%;
  height: 220px;
  object-fit: cover;
  background: var(--md-white);
}

/* Media Dropzone & Grid */
.media-upload-dropzone {
  background: var(--md-blush-light);
  border: 2px dashed var(--md-burgundy);
  padding: 2.25rem;
  text-align: center;
  margin-bottom: 2.25rem;
}

.media-upload-dropzone p {
  max-width: 580px;
  margin: 0.5rem auto 1.25rem;
  font-size: 0.88rem;
  color: var(--md-text-muted);
}

.upload-hero-btn input {
  display: none;
}

.upload-status-msg {
  color: var(--md-burgundy) !important;
  font-weight: 600;
  margin-top: 0.75rem !important;
}

.library-section-title {
  font-family: var(--font-serif);
  font-size: 1.4rem;
  margin-bottom: 1rem;
}

.media-library-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 1.15rem;
}

.media-lib-tile {
  border: 1px solid var(--md-border);
  background: var(--md-ivory);
  overflow: hidden;
}

.media-thumb-box {
  position: relative;
  aspect-ratio: 1 / 1;
  overflow: hidden;
}

.media-thumb-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.media-group-tag {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  background: rgba(36, 6, 15, 0.85);
  color: var(--md-white);
  font-size: 0.58rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  padding: 0.2rem 0.45rem;
}

.media-tile-foot {
  padding: 0.65rem;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.media-tile-foot strong {
  font-size: 0.78rem;
}

.media-tile-foot code {
  font-size: 0.66rem;
  color: var(--md-text-muted);
  word-break: break-all;
}

/* Library Picker Modal */
.library-picker-modal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  z-index: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.picker-dialog {
  background: var(--md-white);
  max-width: 860px;
  width: 100%;
  max-height: 82vh;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
}

.picker-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--md-border);
  margin-bottom: 1rem;
}

.picker-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 0.85rem;
  overflow-y: auto;
}

.picker-item {
  border: 1px solid var(--md-border);
  padding: 0.4rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.picker-item:hover {
  border-color: var(--md-burgundy);
  background: var(--md-blush-light);
}

.picker-item img {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}

.picker-item span {
  font-size: 0.72rem;
}

@media (max-width: 1280px) {
  .admin-product-card {
    grid-template-columns: 210px minmax(0, 1fr);
  }
  .apc-actions-col {
    grid-column: 1 / -1;
    flex-direction: row;
    justify-content: flex-end;
    align-items: center;
    padding-top: 0.75rem;
    border-top: 1px solid var(--md-border);
  }
  .field-row-4 {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
}

@media (max-width: 1080px) {
  .admin-workspace {
    grid-template-columns: 1fr;
  }
  .admin-sidebar {
    border-right: none;
    border-bottom: 1px solid var(--md-border);
  }
  .admin-nav {
    flex-direction: row;
    overflow-x: auto;
  }
  .sidebar-summary-card {
    display: none;
  }
  .admin-product-card {
    grid-template-columns: 1fr;
  }
  .field-row-4,
  .field-row-3,
  .field-row-2,
  .form-grid-2,
  .cloud-grid-2,
  .order-details-grid,
  .brand-images-editor-grid {
    grid-template-columns: 1fr;
  }
}
</style>
