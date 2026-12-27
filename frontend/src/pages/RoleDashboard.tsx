import { useEffect, useState } from 'react';
import {
  Coffee,
  Utensils,
  Wheat,
  Sprout,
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
  type AuthUser,
  type UserRole,
} from '../services/api';
import './RoleDashboard.css';

interface RoleDashboardProps {
  initialRole?: UserRole;
  user?: AuthUser | null;
  apiConnected?: boolean;
  onLogout?: () => void;
}

const FRANCHISES = [
  { id: 1, name: 'Solvo Coffee', branches: 8, products: 142, tag: 'Main Franchise', icon: 'coffee' },
  { id: 2, name: 'Urban Bites', branches: 4, products: 78, tag: '', icon: 'food' },
  { id: 3, name: 'Bakehouse Co.', branches: 3, products: 45, tag: '', icon: 'wheat' },
  { id: 4, name: 'FitFuel Bistro', branches: 2, products: 31, tag: '', icon: 'leaf' },
];

const BRANCHES = [
  { id: 1, name: 'Envigado Center', products: 28, type: 'Main Hub' },
  { id: 2, name: 'Poblado Norte', products: 14, type: 'Express' },
  { id: 3, name: 'Laureles West', products: 18, type: 'Cafe' },
];

const INITIAL_PRODUCTS = [
  { id: 1, name: 'Espresso Blend', category: 'Coffee', stock: 42 },
  { id: 2, name: 'Artisanal Croissant', category: 'Bakery', stock: 3 },
  { id: 3, name: 'Cold Brew 500ml', category: 'Beverage', stock: 0 },
  { id: 4, name: 'Matcha Latte', category: 'Beverage', stock: 15 },
];

export function RoleDashboard({
  initialRole,
  user,
  apiConnected = true,
  onLogout,
}: RoleDashboardProps) {
  const sessionUser = user ?? getStoredUser();
  const resolvedInitialRole: UserRole =
    sessionUser?.role ?? initialRole ?? 'Reader';

  const [role, setRole] = useState<UserRole>(resolvedInitialRole);
  const [search, setSearch] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState(1);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [savingId, setSavingId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setRole(sessionUser?.role ?? initialRole ?? 'Reader');
  }, [sessionUser?.role, initialRole]);

  const canWrite = role === 'Write' || role === 'Admin';
  const canDeleteOrManageUsers = role === 'Admin';

  function adjustStock(id: number, delta: number) {
    if (!canWrite) return;
    setProducts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, stock: Math.max(0, item.stock + delta) } : item
      )
    );
  }

  async function handleUpdateStock(productId: number, stock: number) {
    if (!canWrite) return;
    setSavingId(productId);
    setStatusMessage(null);
    try {
      await api.updateProductStock(productId, stock);
      setStatusMessage(`Stock actualizado para el producto #${productId}.`);
    } catch (err) {
      setStatusMessage(
        err instanceof Error ? err.message : 'No se pudo actualizar el stock.'
      );
    } finally {
      setSavingId(null);
    }
  }

  function handleLogout() {
    authApi.logout();
    if (onLogout) {
      onLogout();
    } else {
      window.location.reload();
    }
  }

  function renderStatus(stock: number) {
    if (stock === 0) return <span className="pill out">Out of Stock</span>;
    if (stock <= 5) return <span className="pill low">Low Stock</span>;
    return <span className="pill ok">In Stock</span>;
  }

  function renderFranchiseIcon(icon: string) {
    if (icon === 'food') return <Utensils size={18} />;
    if (icon === 'wheat') return <Wheat size={18} />;
    if (icon === 'leaf') return <Sprout size={18} />;
    return <Coffee size={18} />;
  }

  const selectedBranch = BRANCHES.find((b) => b.id === selectedBranchId) ?? BRANCHES[0];

  const visibleProducts = products.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (stockFilter === 'low') return item.stock > 0 && item.stock <= 5;
    if (stockFilter === 'out') return item.stock === 0;
    return true;
  });

  const avatarLetter = (sessionUser?.fullName?.[0] ?? role[0] ?? 'A').toUpperCase();

  return (
    <div className="dash-shell">
      <header className="dash-nav">
        <div className="nav-left">
          <div className="nav-logo">S</div>
          <span className="nav-brand">franchises app system</span>
          {apiConnected && <span className="api-badge">.NET 8 API • Connected</span>}

          <select
            className="role-select"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            aria-label="Switch role"
          >
            <option value="Reader">Role: Reader (Read-Only)</option>
            <option value="Write">Role: Write</option>
            <option value="Admin">Role: Admin</option>
          </select>
        </div>

        <div className="nav-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search franchises, branches, products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <nav className="nav-links">
          <a href="#dashboard">Dashboard</a>
          {canDeleteOrManageUsers && <a href="#users">Users &amp; Roles</a>}
          <a href="#analytics">Analytics</a>
          <a href="#settings">Settings</a>
          <button type="button" className="icon-ghost" aria-label="Notifications">
            <Bell size={18} />
          </button>
          <button
            type="button"
            className="icon-ghost"
            onClick={handleLogout}
            aria-label="Sign out"
            title={sessionUser?.email ? `Sign out (${sessionUser.email})` : 'Sign out'}
          >
            <LogOut size={18} />
          </button>
          <div className="avatar" title={sessionUser?.fullName ?? role}>
            {avatarLetter}
          </div>
        </nav>
      </header>

      {role === 'Reader' && (
        <div className="readonly-banner">
          <span>i</span>
          <strong>Read-only access:</strong> You can browse franchises, branches, and live inventory.
        </div>
      )}

      {statusMessage && (
        <div className="readonly-banner" role="status">
          {statusMessage}
        </div>
      )}

      <main className="dash-content">
        <section className="panel">
          <div className="panel-head">
            <h2>Franchises</h2>
            {canWrite && (
              <button type="button" className="btn-primary">
                <Plus size={16} /> New Franchise
              </button>
            )}
          </div>

          <div className="franchise-grid">
            {FRANCHISES.map((f) => (
              <article key={f.id} className="franchise-card">
                <div className="franchise-top">
                  <div className="franchise-icon">{renderFranchiseIcon(f.icon)}</div>
                  {canDeleteOrManageUsers && (
                    <div className="row-actions">
                      <button type="button" aria-label="Edit franchise">
                        <Pencil size={15} />
                      </button>
                      <button type="button" aria-label="Delete franchise">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <h3>{f.name}</h3>
                  <p>
                    {f.branches} Branches • {f.products} Products
                  </p>
                  {f.tag && <span className="main-tag">• {f.tag}</span>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="bottom-grid">
          <section className="panel">
            <div className="panel-head">
              <h2>Branches • Solvo Coffee</h2>
              {canWrite && (
                <button type="button" className="btn-link">
                  + Add Branch
                </button>
              )}
            </div>

            <div className="branch-list">
              {BRANCHES.map((b) => (
                <div
                  key={b.id}
                  className={`branch-item ${b.id === selectedBranchId ? 'active' : ''}`}
                  onClick={() => setSelectedBranchId(b.id)}
                >
                  <div>
                    <strong>{b.name}</strong>
                    <p>
                      {b.products} Products • {b.type}
                    </p>
                  </div>
                  {canDeleteOrManageUsers && (
                    <div className="row-actions">
                      <button type="button" aria-label="Edit branch">
                        <Pencil size={15} />
                      </button>
                      <button type="button" aria-label="Delete branch">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {canWrite && (
              <button type="button" className="dashed-btn">
                + Create New Branch
              </button>
            )}
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Products &amp; Stock • {selectedBranch.name}</h2>
              <div className="stock-controls">
                <button
                  type="button"
                  className={stockFilter === 'all' ? 'chip active' : 'chip'}
                  onClick={() => setStockFilter('all')}
                >
                  All 28
                </button>
                <button
                  type="button"
                  className={stockFilter === 'low' ? 'chip active' : 'chip'}
                  onClick={() => setStockFilter('low')}
                >
                  Low Stock 3
                </button>
                <button
                  type="button"
                  className={stockFilter === 'out' ? 'chip active' : 'chip'}
                  onClick={() => setStockFilter('out')}
                >
                  Out of Stock 1
                </button>
                {canWrite && (
                  <button type="button" className="btn-primary">
                    + Add Product
                  </button>
                )}
              </div>
            </div>

            <div className="product-rows">
              {visibleProducts.map((p) => (
                <div key={p.id} className="product-row">
                  <div>
                    <strong>{p.name}</strong>
                    <p>
                      {p.category} • Stock: {p.stock} units
                    </p>
                  </div>

                  <div className="product-right">
                    {renderStatus(p.stock)}

                    {canWrite ? (
                      <div className="stepper">
                        <button
                          type="button"
                          onClick={() => adjustStock(p.id, -1)}
                          aria-label="Decrease stock"
                        >
                          <Minus size={14} />
                        </button>
                        <span>{p.stock}</span>
                        <button
                          type="button"
                          onClick={() => adjustStock(p.id, 1)}
                          aria-label="Increase stock"
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn-outline"
                          disabled={savingId === p.id}
                          onClick={() => handleUpdateStock(p.id, p.stock)}
                        >
                          {savingId === p.id ? 'Saving...' : 'Update'}
                        </button>
                      </div>
                    ) : (
                      <span className="units-label">{p.stock} units</span>
                    )}

                    {canDeleteOrManageUsers && (
                      <div className="row-actions">
                        <button type="button" aria-label="Edit product">
                          <Pencil size={15} />
                        </button>
                        <button type="button" aria-label="Delete product">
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