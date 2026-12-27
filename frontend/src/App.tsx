import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import {
  Coffee,
  Search,
  Pencil,
  Trash2,
  Plus,
  Minus,
  Bell,
  LogOut,
} from 'lucide-react';
import {
  api,
  authApi,
  getStoredUser,
  getToken,
  type AuthResponse,
  type BranchDto,
  type FranchiseDto,
  type ProductDto,
  type UserRole,
} from './services/api';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import './pages/RoleDashboard.css';

// Main dashboard connected to the real API and saved login role
export function DashboardPage() {
  const navigate = useNavigate();

  // Lists and selected items from the backend
  const [franchises, setFranchises] = useState<FranchiseDto[]>([]);
  const [selectedFranchiseId, setSelectedFranchiseId] = useState<number | null>(null);
  const [branches, setBranches] = useState<BranchDto[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(null);
  const [products, setProducts] = useState<ProductDto[]>([]);

  // Form inputs and filters
  const [franchiseName, setFranchiseName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [productName, setProductName] = useState('');
  const [productStock, setProductStock] = useState(0);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');

  // Start with the saved user role, or Reader if not logged in
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [role, setRole] = useState<UserRole>(() => getStoredUser()?.role ?? 'Reader');
  const [error, setError] = useState<string | null>(null);

  // Simple permission flags for the UI
  const canWrite = role === 'Write' || role === 'Admin';
  const canAdmin = role === 'Admin';
  const isLoggedIn = Boolean(getToken() && currentUser);

  // Fetch all franchises
  async function loadFranchises() {
    try {
      setError(null);
      const data = await api.getFranchises();
      setFranchises(data);
      if (data.length > 0 && selectedFranchiseId === null) {
        setSelectedFranchiseId(data[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load franchises.');
    }
  }

  // Fetch branches for the active franchise
  async function loadBranches(franchiseId: number) {
    try {
      setError(null);
      const data = await api.getBranches(franchiseId);
      setBranches(data);
      setSelectedBranchId(data[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load branches.');
    }
  }

  // Fetch products for the active branch
  async function loadProducts(branchId: number) {
    try {
      setError(null);
      const data = await api.getProducts(branchId);
      setProducts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load products.');
    }
  }

  // Load franchises when the page opens
  useEffect(() => {
    void loadFranchises();
  }, []);

  // Reload branches when the selected franchise changes
  useEffect(() => {
    if (selectedFranchiseId !== null) {
      void loadBranches(selectedFranchiseId);
    } else {
      setBranches([]);
      setSelectedBranchId(null);
    }
  }, [selectedFranchiseId]);

  // Reload products when the selected branch changes
  useEffect(() => {
    if (selectedBranchId !== null) {
      void loadProducts(selectedBranchId);
    } else {
      setProducts([]);
    }
  }, [selectedBranchId]);

  // Create a franchise and refresh the list
  async function handleCreateFranchise(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite || !franchiseName.trim()) return;
    try {
      setError(null);
      await api.createFranchise(franchiseName.trim());
      setFranchiseName('');
      await loadFranchises();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create franchise.');
    }
  }

  // Create a branch inside the selected franchise
  async function handleCreateBranch(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite || selectedFranchiseId === null || !branchName.trim()) return;
    try {
      setError(null);
      await api.createBranch(selectedFranchiseId, branchName.trim());
      setBranchName('');
      await loadBranches(selectedFranchiseId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create branch.');
    }
  }

  // Create a product inside the selected branch
  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!canWrite || selectedBranchId === null || !productName.trim()) return;
    try {
      setError(null);
      await api.createProduct(selectedBranchId, productName.trim(), productStock);
      setProductName('');
      setProductStock(0);
      await loadProducts(selectedBranchId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create product.');
    }
  }

  // Save a +1 or -1 stock change in the API
  async function handleStockDelta(product: ProductDto, delta: number) {
    if (!canWrite) return;
    const nextStock = Math.max(0, product.stock + delta);
    try {
      setError(null);
      await api.updateProductStock(product.id, nextStock);
      if (selectedBranchId !== null) {
        await loadProducts(selectedBranchId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update stock.');
    }
  }

  // Clear saved auth and go to login
  function handleLogout() {
    authApi.logout();
    setCurrentUser(null);
    setRole('Reader');
    navigate('/login');
  }

  // Placeholders until edit/delete routes exist in the API
  function handleAdminEdit(label: string) {
    if (!canAdmin) return;
    setError(`Edit is not ready in the API yet for: ${label}`);
  }

  function handleAdminDelete(label: string) {
    if (!canAdmin) return;
    setError(`Delete is not ready in the API yet for: ${label}`);
  }

  // Badge for stock levels
  function renderStatus(stock: number) {
    if (stock === 0) return <span className="pill out">Out of Stock</span>;
    if (stock <= 5) return <span className="pill low">Low Stock</span>;
    return <span className="pill ok">In Stock</span>;
  }

  // Search and stock filters
  const visibleFranchises = franchises.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  const visibleProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (stockFilter === 'low') return p.stock > 0 && p.stock <= 5;
    if (stockFilter === 'out') return p.stock === 0;
    return true;
  });

  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;
  const selectedFranchise = franchises.find((f) => f.id === selectedFranchiseId);
  const selectedBranch = branches.find((b) => b.id === selectedBranchId);
  const avatarLetter = (currentUser?.fullName?.[0] ?? role[0] ?? 'R').toUpperCase();

  return (
    <div className="dash-shell">
      {/* Top navigation bar */}
      <header className="dash-nav">
        <div className="nav-left">
          <div className="nav-logo">F</div>
          <span className="nav-brand">franchises app system</span>
          <span className="api-badge">.NET 8 API • Connected</span>

          {/* Switch role locally to test UI states */}
          <select
            className="role-select"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            aria-label="Select user role"
          >
            <option value="Reader">Role: Reader (Read-Only)</option>
            <option value="Write">Role: Write</option>
            <option value="Admin">Role: Admin</option>
          </select>
        </div>

        {/* Search box */}
        <div className="nav-search">
          <Search size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search franchises, branches, products..."
          />
        </div>

        {/* Navigation and session actions */}
        <nav className="nav-links">
          <Link to="/">Dashboard</Link>
          {canAdmin && <a href="#users">Users &amp; Roles</a>}
          {!isLoggedIn && <Link to="/login">Login</Link>}
          {!isLoggedIn && <Link to="/register">Register</Link>}
          <button type="button" className="icon-ghost" aria-label="Notifications">
            <Bell size={18} />
          </button>
          {isLoggedIn && (
            <button
              type="button"
              className="icon-ghost"
              onClick={handleLogout}
              aria-label="Log out"
              title={currentUser?.email ? `Log out (${currentUser.email})` : 'Log out'}
            >
              <LogOut size={18} />
            </button>
          )}
          <div className="avatar" title={currentUser?.fullName ?? role}>
            {avatarLetter}
          </div>
        </nav>
      </header>

      {/* Read-only notice for Reader */}
      {role === 'Reader' && (
        <div className="readonly-banner">
          <span>i</span>
          <strong>Read-only access:</strong> You can browse franchises, branches, and live inventory.
        </div>
      )}

      <main className="dash-content">
        {error && (
          <div className="readonly-banner" style={{ color: 'crimson', borderColor: '#fecaca' }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Franchises section */}
        <section className="panel">
          <div className="panel-head">
            <h2>Franchises</h2>

            {/* Create form for Write and Admin */}
            {canWrite && (
              <form onSubmit={handleCreateFranchise} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  value={franchiseName}
                  onChange={(e) => setFranchiseName(e.target.value)}
                  placeholder="New franchise name"
                  style={{
                    padding: '0.45rem 0.75rem',
                    borderRadius: 9,
                    border: '1px solid #cbd5e1',
                  }}
                />
                <button type="submit" className="btn-primary">
                  <Plus size={16} /> New Franchise
                </button>
              </form>
            )}
          </div>

          <div className="franchise-grid">
            {visibleFranchises.map((f) => (
              <article
                key={f.id}
                className="franchise-card"
                onClick={() => setSelectedFranchiseId(f.id)}
                style={{
                  cursor: 'pointer',
                  borderColor: f.id === selectedFranchiseId ? '#0066cc' : '#e2e8f0',
                }}
              >
                <div className="franchise-top">
                  <div className="franchise-icon">
                    <Coffee size={18} />
                  </div>

                  {/* Edit and delete buttons for Admin */}
                  {canAdmin && (
                    <div className="row-actions">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdminEdit(f.name);
                        }}
                        aria-label="Edit franchise"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdminDelete(f.name);
                        }}
                        aria-label="Delete franchise"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <h3>{f.name}</h3>
                  <p>ID #{f.id}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Branches and products grid */}
        <div className="bottom-grid">
          {/* Branches panel */}
          <section className="panel">
            <div className="panel-head">
              <h2>Branches {selectedFranchise ? `• ${selectedFranchise.name}` : ''}</h2>
            </div>

            <div className="branch-list">
              {branches.map((b) => (
                <div
                  key={b.id}
                  className={`branch-item ${b.id === selectedBranchId ? 'active' : ''}`}
                  onClick={() => setSelectedBranchId(b.id)}
                >
                  <div>
                    <strong>{b.name}</strong>
                    <p>Branch #{b.id}</p>
                  </div>

                  {canAdmin && (
                    <div className="row-actions">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdminEdit(b.name);
                        }}
                        aria-label="Edit branch"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAdminDelete(b.name);
                        }}
                        aria-label="Delete branch"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Create form for Write and Admin */}
            {canWrite && selectedFranchiseId !== null && (
              <form
                onSubmit={handleCreateBranch}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.9rem' }}
              >
                <input
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="New branch name"
                  style={{
                    padding: '0.5rem 0.75rem',
                    borderRadius: 9,
                    border: '1px solid #cbd5e1',
                  }}
                />
                <button type="submit" className="dashed-btn">
                  + Create New Branch
                </button>
              </form>
            )}
          </section>

          {/* Products and stock panel */}
          <section className="panel">
            <div className="panel-head">
              <h2>Products &amp; Stock {selectedBranch ? `• ${selectedBranch.name}` : ''}</h2>

              <div className="stock-controls">
                <button
                  type="button"
                  className={stockFilter === 'all' ? 'chip active' : 'chip'}
                  onClick={() => setStockFilter('all')}
                >
                  All {products.length}
                </button>
                <button
                  type="button"
                  className={stockFilter === 'low' ? 'chip active' : 'chip'}
                  onClick={() => setStockFilter('low')}
                >
                  Low Stock {lowStockCount}
                </button>
                <button
                  type="button"
                  className={stockFilter === 'out' ? 'chip active' : 'chip'}
                  onClick={() => setStockFilter('out')}
                >
                  Out of Stock {outOfStockCount}
                </button>
              </div>
            </div>

            {/* Create form for Write and Admin */}
            {canWrite && selectedBranchId !== null && (
              <form
                onSubmit={handleCreateProduct}
                style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}
              >
                <input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="New product name"
                  style={{
                    flex: 1,
                    minWidth: 160,
                    padding: '0.45rem 0.75rem',
                    borderRadius: 9,
                    border: '1px solid #cbd5e1',
                  }}
                />
                <input
                  type="number"
                  value={productStock}
                  onChange={(e) => setProductStock(Number(e.target.value))}
                  min={0}
                  style={{
                    width: 85,
                    padding: '0.45rem 0.75rem',
                    borderRadius: 9,
                    border: '1px solid #cbd5e1',
                  }}
                />
                <button type="submit" className="btn-primary">
                  + Add Product
                </button>
              </form>
            )}

            <div className="product-rows">
              {visibleProducts.map((p) => (
                <div key={p.id} className="product-row">
                  <div>
                    <strong>{p.name}</strong>
                    <p>Stock: {p.stock} units</p>
                  </div>

                  <div className="product-right">
                    {renderStatus(p.stock)}

                    {/* Stock buttons for Write and Admin */}
                    {canWrite ? (
                      <div className="stepper">
                        <button
                          type="button"
                          onClick={() => void handleStockDelta(p, -1)}
                          aria-label="Decrease stock"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{p.stock}</span>
                        <button
                          type="button"
                          onClick={() => void handleStockDelta(p, 1)}
                          aria-label="Increase stock"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ) : (
                      <span className="units-label">{p.stock} units</span>
                    )}

                    {/* Edit and delete buttons for Admin */}
                    {canAdmin && (
                      <div className="row-actions">
                        <button
                          type="button"
                          onClick={() => handleAdminEdit(p.name)}
                          aria-label="Edit product"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAdminDelete(p.name)}
                          aria-label="Delete product"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

// Route wrapper so login and register can navigate inside the router
function AppRoutes() {
  const navigate = useNavigate();

  function handleAuthSuccess(_session: AuthResponse) {
    navigate('/');
  }

  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route
        path="/login"
        element={
          <LoginPage
            onAuthSuccess={handleAuthSuccess}
            onSwitchToRegister={() => navigate('/register')}
          />
        }
      />
      <Route
        path="/register"
        element={
          <RegisterPage
            onAuthSuccess={handleAuthSuccess}
            onSwitchToLogin={() => navigate('/login')}
          />
        }
      />
    </Routes>
  );
}

// App entry point
export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;