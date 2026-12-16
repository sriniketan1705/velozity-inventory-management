
import { useEffect, useMemo, useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate
} from 'react-router-dom';
import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  BarChart3,
  Boxes,
  BrainCircuit,
  ChevronDown,
  CircleHelp,
  Command,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  Warehouse,
  X,
  CheckCircle2,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { api, errorMessage } from './api';

type User = {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'STAFF';
};

const nav = [
  ['Overview', LayoutDashboard, '/'],
  ['Products', Package, '/products'],
  ['Inventory', Boxes, '/inventory'],
  ['Suppliers', Truck, '/suppliers'],
  ['Purchases', ArrowDownToLine, '/purchases'],
  ['Orders', ShoppingCart, '/orders'],
  ['AI Assistant', BrainCircuit, '/ai']
] as const;

function Login({ onLogin }: { onLogin: (u: User, t: string) => void }) {
  const [email, setEmail] = useState('admin@velozity.demo');
  const [password, setPassword] = useState('Admin@123');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');

    try {
      const { data } = await api.post('/auth/login', {
        email,
        password
      });

      onLogin(data.user, data.token);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-shell">
      <div className="login-art">
        <div className="brand">
          <span className="brand-mark">V</span>
          <span>
            velozity<span className="brand-dot">.</span>
          </span>
        </div>

        <div className="art-copy">
          <div className="eyebrow">INVENTORY INTELLIGENCE</div>
          <h1>
            Clarity for every
            <br />
            <em>moving part.</em>
          </h1>
          <p>
            One connected workspace to manage stock, orders, suppliers and
            smarter decisions.
          </p>

          <div className="art-stats">
            <div>
              <b>360°</b>
              <small>Business visibility</small>
            </div>
            <div>
              <b>Real-time</b>
              <small>Stock intelligence</small>
            </div>
          </div>
        </div>

        <div className="art-grid" />
      </div>

      <div className="login-panel">
        <form onSubmit={go} className="login-card">
          <div className="eyebrow">WELCOME BACK</div>
          <h2>Sign in to your workspace</h2>
          <p className="muted">Enter your credentials to continue.</p>

          {err && <div className="alert error">{err}</div>}

          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button className="btn primary full" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in to dashboard'}
          </button>

          <div className="demo-hint">
            <b>Demo access</b>
            <span>Admin: admin@velozity.demo / Admin@123</span>
            <span>Staff: staff@velozity.demo / Staff@123</span>
          </div>

          <small className="muted center">
            Secure workspace · Velozity Global Solutions
          </small>
        </form>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState<User | null>(() => {
    try {
      return JSON.parse(localStorage.getItem('velo_user') || 'null');
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(localStorage.getItem('velo_token'));
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);

  const navTo = useNavigate();
  const loc = useLocation();

  const login = (u: User, t: string) => {
    localStorage.setItem('velo_token', t);
    localStorage.setItem('velo_user', JSON.stringify(u));
    setUser(u);
    setToken(t);
    navTo('/');
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setToken(null);
    navTo('/login');
  };

  useEffect(() => {
    if (token && !user) {
      api.get('/auth/me')
        .then(({ data }) => setUser(data.user))
        .catch(() => logout());
    }
  }, []);

  if (!token || !user) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={login} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  const title = nav.find((n) => n[2] === loc.pathname)?.[0] || 'Overview';

  return (
    <div className={`app-shell ${collapsed ? 'collapsed' : ''}`}>
      <aside className={`sidebar ${mobile ? 'mobile-open' : ''}`}>
        <div className="side-brand">
          <span className="brand-mark">V</span>
          {!collapsed && (
            <span>
              velozity<span className="brand-dot">.</span>
            </span>
          )}
          <button
            className="icon-btn mobile-close"
            onClick={() => setMobile(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-icon">VG</div>
          {!collapsed && (
            <div>
              <b>Velozity Global</b>
              <small>Operations workspace</small>
            </div>
          )}
          <ChevronDown size={15} />
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {nav.map(([label, Icon, path]) => (
            <a
              key={path}
              href={path}
              onClick={(e) => {
                e.preventDefault();
                navTo(path);
                setMobile(false);
              }}
              className={`nav-link ${
                loc.pathname === path ? 'active' : ''
              }`}
            >
              <Icon size={18} />
              {!collapsed && <span>{label}</span>}
              {!collapsed && label === 'Inventory' && (
                <i className="nav-pulse" />
              )}
            </a>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="nav-label">SUPPORT</div>

          <a
            className="nav-link"
            href="#"
            onClick={(e) => e.preventDefault()}
          >
            <CircleHelp size={18} />
            {!collapsed && <span>Help center</span>}
          </a>

          <div className="plan-card">
            <div className="plan-icon">
              <Command size={16} />
            </div>

            {!collapsed && (
              <>
                <b>Inventory Pro</b>
                <small>All systems operational</small>
                <div className="plan-line">
                  <span />
                </div>
              </>
            )}
          </div>

          <button className="nav-link" onClick={logout}>
            <LogOut size={18} />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button
              className="icon-btn menu-toggle"
              onClick={() => setMobile(true)}
            >
              <Menu size={19} />
            </button>

            <button
              className="icon-btn collapse-toggle"
              onClick={() => setCollapsed(!collapsed)}
            >
              <Menu size={19} />
            </button>

            <div className="breadcrumbs">
              Workspace <span>/</span> <b>{title}</b>
            </div>
          </div>

          <div className="top-actions">
            <div className="system-status">
              <span /> All systems normal
            </div>

            <div className="top-divider" />

            <div className="user-menu">
              <div className="avatar">
                {user.name
                  .split(' ')
                  .map((x) => x[0])
                  .slice(0, 2)
                  .join('')}
              </div>

              <div className="user-meta">
                <b>{user.name}</b>
                <small>
                  {user.role === 'ADMIN' ? 'Administrator' : 'Staff member'}
                </small>
              </div>

              <button className="icon-btn" onClick={logout}>
                <LogOut size={16} />
              </button>
            </div>
          </div>
        </header>

        <div className="page-wrap">
          <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/products" element={<Products user={user} />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/suppliers" element={<Suppliers user={user} />} />
            <Route path="/purchases" element={<Purchases user={user} />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/ai" element={<Assistant />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>

        <footer>
          © 2026 Velozity Global Solutions
          <span>Built for operational clarity</span>
        </footer>
      </main>
    </div>
  );
}

function PageHead({
  eyebrow,
  title,
  desc,
  action
}: {
  eyebrow: string;
  title: string;
  desc: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  Icon,
  tone = 'blue'
}: {
  label: string;
  value: string | number;
  sub: string;
  Icon: any;
  tone?: string;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-sub">{sub}</div>
    </div>
  );
}

function Dashboard({ user }: { user: User }) {
  const [d, setD] = useState<any>(null);
  const [range, setRange] = useState('month');
  const [err, setErr] = useState('');

  const load = () => {
    const now = new Date();

    const from =
      range === '30days'
        ? new Date(now.getTime() - 30 * 86400000)
        : range === 'year'
          ? new Date(now.getFullYear(), 0, 1)
          : new Date(now.getFullYear(), now.getMonth(), 1);

    api.get('/dashboard', {
      params: {
        from: from.toISOString().slice(0, 10),
        to: now.toISOString().slice(0, 10)
      }
    })
      .then((x) => setD(x.data))
      .catch((e) => setErr(errorMessage(e)));
  };

  useEffect(() => {
    load();
  }, [range]);

  return (
    <>
      <PageHead
        eyebrow="BUSINESS OVERVIEW"
        title={`Good ${
          new Date().getHours() < 12
            ? 'morning'
            : new Date().getHours() < 18
              ? 'afternoon'
              : 'evening'
        }, ${user.name.split(' ')[0]}`}
        desc="Here's what's happening across your inventory today."
        action={
          <button className="btn secondary" onClick={load}>
            <RefreshCw size={15} /> Refresh data
          </button>
        }
      />

      {err && <div className="alert error">{err}</div>}

      {!d ? (
        <div className="loading">Loading live business metrics…</div>
      ) : (
        <>
          <div className="stats-grid">
            <Stat
              label="Active products"
              value={d.totalProducts}
              sub="In your catalogue"
              Icon={Package}
            />
            <Stat
              label="Inventory units"
              value={d.inventoryUnits.toLocaleString()}
              sub="Available stock"
              Icon={Boxes}
              tone="purple"
            />
            <Stat
              label="Inventory value"
              value={`₹${Number(d.inventoryValue).toLocaleString('en-IN', {
                maximumFractionDigits: 0
              })}`}
              sub="At cost price"
              Icon={Wallet}
              tone="green"
            />
            <Stat
              label="Total orders"
              value={d.totalOrders}
              sub="All-time orders"
              Icon={ShoppingCart}
              tone="orange"
            />
          </div>

          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-head">
                <div>
                  <h3>Sales performance</h3>
                  <p>Revenue from recorded customer orders</p>
                </div>

                <select
                  className="range-select"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                >
                  <option value="month">This month</option>
                  <option value="30days">Last 30 days</option>
                  <option value="year">This year</option>
                </select>
              </div>

              <div className="sales-highlight">
                <div>
                  <small>
                    Recorded sales ·{' '}
                    {range === 'month'
                      ? 'This month'
                      : range === '30days'
                        ? 'Last 30 days'
                        : 'This year'}
                  </small>
                  <h2>
                    ₹
                    {Number(d.sales.revenue).toLocaleString('en-IN', {
                      maximumFractionDigits: 0
                    })}
                  </h2>
                </div>

                <div className="sales-orders">
                  <b>{d.sales.orders}</b>
                  <small>orders in period</small>
                </div>
              </div>

              <div className="chart-placeholder">
                <div className="chart-bars">
                  {(d.monthlySales || []).map((m: any, i: number) => {
                    const max = Math.max(
                      1,
                      ...(d.monthlySales || []).map((x: any) => x.revenue)
                    );

                    return (
                      <div
                        key={i}
                        title={`${m.month}: ₹${Number(m.revenue).toLocaleString('en-IN')}`}
                        style={{
                          height: `${Math.max(3, (m.revenue / max) * 100)}%`,
                          opacity: m.revenue ? 1 : 0.18
                        }}
                      />
                    );
                  })}
                </div>

                <div className="chart-labels">
                  {(d.monthlySales || []).map((m: any) => (
                    <span key={m.month}>{m.month}</span>
                  ))}
                </div>

                <small className="chart-note">
                  Monthly revenue from non-cancelled orders · current calendar
                  year.
                </small>
              </div>
            </section>

            <section className="panel">
              <div className="panel-head">
                <div>
                  <h3>Stock health</h3>
                  <p>Products at or below minimum threshold</p>
                </div>
                <span className="count-badge">{d.lowStockCount} alerts</span>
              </div>

              <div className="stock-health">
                <div className="health-ring">
                  <div>
                    <b>{d.lowStockCount}</b>
                    <small>at risk</small>
                  </div>
                </div>

                <div className="health-legend">
                  <div>
                    <i className="dot red" />
                    Low stock <b>{d.lowStockCount}</b>
                  </div>
                  <div>
                    <i className="dot green" />
                    Healthy{' '}
                    <b>{Math.max(0, d.totalProducts - d.lowStockCount)}</b>
                  </div>
                </div>
              </div>

              <div className="stock-list">
                {d.lowStock.slice(0, 4).map((p: any) => (
                  <div className="stock-row" key={p.id}>
                    <div className="product-mini">{p.name.slice(0, 1)}</div>
                    <div className="stock-name">
                      <b>{p.name}</b>
                      <small>{p.sku}</small>
                    </div>
                    <span className="stock-count">
                      {p.stock} / {p.minStock}
                    </span>
                  </div>
                ))}

                {!d.lowStock.length && (
                  <div className="empty-inline">
                    <CheckCircle2 size={17} /> All products are above threshold.
                  </div>
                )}
              </div>
            </section>

            <section className="panel wide">
              <div className="panel-head">
                <div>
                  <h3>Recent orders</h3>
                  <p>Latest customer activity</p>
                </div>
                <a href="/orders" className="text-link">
                  View all orders →
                </a>
              </div>

              <OrderTable rows={d.recentOrders} />
            </section>

            <section className="panel">
              <div className="panel-head">
                <div>
                  <h3>Top-selling products</h3>
                  <p>By recorded units ordered</p>
                </div>
              </div>

              {d.topSelling.length ? (
                d.topSelling.map((p: any, i: number) => (
                  <div className="top-product" key={p.sku}>
                    <span className="rank">0{i + 1}</span>
                    <div>
                      <b>{p.name}</b>
                      <small>{p.sku}</small>
                    </div>
                    <strong>
                      {p.qty} <small>units</small>
                    </strong>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  No sales history yet. Create orders to see top sellers.
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}

function OrderTable({ rows }: { rows: any[] }) {
  if (!rows?.length) {
    return (
      <div className="empty-state">
        No orders yet. New customer orders will appear here.
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ORDER</th>
            <th>CUSTOMER</th>
            <th>ITEMS</th>
            <th>AMOUNT</th>
            <th>STATUS</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id}>
              <td>
                <b className="mono">{o.orderNumber}</b>
              </td>
              <td>{o.customerName}</td>
              <td>{o.items?.length || 0} items</td>
              <td className="amount">
                ₹{Number(o.total).toLocaleString('en-IN')}
              </td>
              <td>
                <Status value={o.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Status({ value }: { value: string }) {
  return <span className={`status ${value.toLowerCase()}`}>{value}</span>;
}

function Modal({
  title,
  onClose,
  children
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return <label className="field">{label}{children}</label>;
}

function Products({ user }: { user: User }) {
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const admin = user.role === 'ADMIN';

  const load = () =>
    api.get('/products', { params: { q } })
      .then((x) => setRows(x.data))
      .catch((e) => setMsg(errorMessage(e)));

  useEffect(() => {
    load();
  }, [q]);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);

    const f = new FormData(e.currentTarget);
    const data = Object.fromEntries(f.entries());

    try {
      if (editing) {
        await api.patch(`/products/${editing.id}`, data);
      } else {
        await api.post('/products', data);
      }

      setModal(false);
      setEditing(null);
      load();
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const deactivate = async (id: string) => {
    if (
      confirm(
        'Deactivate this product? Historical orders will be preserved.'
      )
    ) {
      try {
        await api.delete(`/products/${id}`);
        load();
      } catch (e) {
        setMsg(errorMessage(e));
      }
    }
  };

  return (
    <>
      <PageHead
        eyebrow="CATALOGUE"
        title="Products"
        desc="Manage your product catalogue, pricing and stock thresholds."
        action={
          admin ? (
            <button
              className="btn primary"
              onClick={() => {
                setEditing(null);
                setModal(true);
              }}
            >
              <Plus size={16} /> Add product
            </button>
          ) : null
        }
      />

      {msg && (
        <div className="alert error">
          {msg}
          <button onClick={() => setMsg('')}>Dismiss</button>
        </div>
      )}

      <div className="panel">
        <div className="toolbar">
          <div className="search-box">
            <Search size={16} />
            <input
              placeholder="Search by product, SKU or category…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <span className="muted">{rows.length} products</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>SKU</th>
                <th>CATEGORY</th>
                <th>COST PRICE</th>
                <th>SELL PRICE</th>
                <th>STOCK</th>
                <th>STATUS</th>
                {admin && <th />}
              </tr>
            </thead>

            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="product-cell">
                      <div className="product-mini">{p.name[0]}</div>
                      <div>
                        <b>{p.name}</b>
                        <small>{p.description || '—'}</small>
                      </div>
                    </div>
                  </td>
                  <td className="mono">{p.sku}</td>
                  <td>{p.category}</td>
                  <td>₹{Number(p.costPrice).toLocaleString('en-IN')}</td>
                  <td className="amount">
                    ₹{Number(p.sellingPrice).toLocaleString('en-IN')}
                  </td>
                  <td>
                    <span className={p.stock <= p.minStock ? 'low-number' : ''}>
                      {p.stock}
                    </span>
                    <small className="cell-sub">Min {p.minStock}</small>
                  </td>
                  <td>
                    <Status value={p.active ? 'Active' : 'Inactive'} />
                  </td>
                  {admin && (
                    <td>
                      <button
                        className="small-action"
                        onClick={() => {
                          setEditing(p);
                          setModal(true);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="small-action danger-text"
                        onClick={() => deactivate(p.id)}
                      >
                        Deactivate
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {!rows.length && (
            <div className="empty-state">
              No products found. Try another search or add a product.
            </div>
          )}
        </div>
      </div>

      {modal && (
        <Modal
          title={editing ? 'Edit product' : 'Create product'}
          onClose={() => setModal(false)}
        >
          <form onSubmit={save} className="form-grid">
            <Field label="Product name">
              <input
                name="name"
                defaultValue={editing?.name}
                required
                minLength={2}
              />
            </Field>

            <Field label="SKU">
              <input name="sku" defaultValue={editing?.sku} required />
            </Field>

            <Field label="Category">
              <input
                name="category"
                defaultValue={editing?.category}
                required
              />
            </Field>

            <Field label="Description">
              <input
                name="description"
                defaultValue={editing?.description}
              />
            </Field>

            <Field label="Cost price (₹)">
              <input
                name="costPrice"
                type="number"
                min="0"
                step="0.01"
                defaultValue={editing?.costPrice || 0}
                required
              />
            </Field>

            <Field label="Selling price (₹)">
              <input
                name="sellingPrice"
                type="number"
                min="0"
                step="0.01"
                defaultValue={editing?.sellingPrice || 0}
                required
              />
            </Field>

            {!editing && (
              <Field label="Opening stock">
                <input
                  name="stock"
                  type="number"
                  min="0"
                  defaultValue="0"
                  required
                />
              </Field>
            )}

            <Field label="Minimum stock">
              <input
                name="minStock"
                type="number"
                min="0"
                defaultValue={editing?.minStock ?? 5}
                required
              />
            </Field>

            <div className="form-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button className="btn primary" disabled={busy}>
                {busy ? 'Saving…' : 'Save product'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Inventory() {
  const [rows, setRows] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () =>
    Promise.all([
      api.get('/inventory/movements'),
      api.get('/products')
    ])
      .then(([a, b]) => {
        setRows(a.data);
        setProducts(b.data);
      })
      .catch((e) => setMsg(errorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const data = Object.fromEntries(
      new FormData(e.currentTarget).entries()
    );

    try {
      await api.post('/inventory/movements', {
        ...data,
        quantity: Number(data.quantity)
      });

      setModal(false);
      load();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  return (
    <>
      <PageHead
        eyebrow="STOCK CONTROL"
        title="Inventory"
        desc="Track every stock movement with a complete audit trail."
        action={
          <button className="btn primary" onClick={() => setModal(true)}>
            <Plus size={16} /> Record movement
          </button>
        }
      />

      {msg && <div className="alert error">{msg}</div>}

      <div className="stats-grid compact">
        <Stat
          label="Tracked movements"
          value={rows.length}
          sub="Latest 250 records"
          Icon={Activity}
        />
        <Stat
          label="Products monitored"
          value={products.filter((p) => p.active).length}
          sub="Active catalogue"
          Icon={Boxes}
          tone="purple"
        />
        <Stat
          label="Low stock alerts"
          value={products.filter(
            (p) => p.active && p.stock <= p.minStock
          ).length}
          sub="At or below threshold"
          Icon={AlertTriangle}
          tone="orange"
        />
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h3>Stock movement history</h3>
            <p>Every incoming, outgoing and manual adjustment.</p>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>MOVEMENT</th>
                <th>QUANTITY</th>
                <th>BEFORE</th>
                <th>AFTER</th>
                <th>REASON</th>
                <th>DATE</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((m) => (
                <tr key={m.id}>
                  <td>
                    <b>{m.product?.name}</b>
                    <small className="cell-sub">{m.product?.sku}</small>
                  </td>
                  <td>
                    <span className={`movement ${m.type.toLowerCase()}`}>
                      {m.type}
                    </span>
                  </td>
                  <td>{m.quantity}</td>
                  <td>{m.before}</td>
                  <td>
                    <b>{m.after}</b>
                  </td>
                  <td>{m.reason}</td>
                  <td>{new Date(m.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {!rows.length && (
            <div className="empty-state">No stock movements recorded.</div>
          )}
        </div>
      </div>

      {modal && (
        <Modal
          title="Record stock movement"
          onClose={() => setModal(false)}
        >
          <form className="form-grid" onSubmit={save}>
            <Field label="Product">
              <select name="productId" required>
                <option value="">Select product</option>
                {products.filter((p) => p.active).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.sku} (stock {p.stock})
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Movement type">
              <select name="type">
                <option value="IN">Stock In</option>
                <option value="OUT">Stock Out</option>
                <option value="ADJUSTMENT">Set stock to</option>
              </select>
            </Field>

            <Field label="Quantity">
              <input name="quantity" type="number" min="1" required />
            </Field>

            <Field label="Reason">
              <input
                name="reason"
                placeholder="e.g. New shipment / damaged goods"
                minLength={3}
                required
              />
            </Field>

            <div className="form-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button className="btn primary">Save movement</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Suppliers({ user }: { user: User }) {
  const [rows, setRows] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const [msg, setMsg] = useState('');

  const load = () =>
    api.get('/suppliers')
      .then((x) => setRows(x.data))
      .catch((e) => setMsg(errorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const d = Object.fromEntries(
      new FormData(e.currentTarget).entries()
    );

    try {
      if (edit) {
        await api.patch(`/suppliers/${edit.id}`, d);
      } else {
        await api.post('/suppliers', d);
      }

      setModal(false);
      load();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  return (
    <>
      <PageHead
        eyebrow="PARTNERS"
        title="Suppliers"
        desc="Keep supplier contacts and purchasing relationships organized."
        action={
          user.role === 'ADMIN' ? (
            <button
              className="btn primary"
              onClick={() => {
                setEdit(null);
                setModal(true);
              }}
            >
              <Plus size={16} /> Add supplier
            </button>
          ) : null
        }
      />

      {msg && <div className="alert error">{msg}</div>}

      <div className="supplier-grid">
        {rows.map((s) => (
          <div className="supplier-card" key={s.id}>
            <div className="supplier-avatar">{s.name.slice(0, 1)}</div>

            <div className="supplier-main">
              <h3>{s.name}</h3>
              <p>{s.email || 'No email added'}</p>
              <p>{s.phone || 'No phone added'}</p>
              <small>{s.address || 'Address not provided'}</small>
            </div>

            <div className="supplier-foot">
              <span>{s._count?.purchases || 0} purchase orders</span>
              {user.role === 'ADMIN' && (
                <button
                  className="small-action"
                  onClick={() => {
                    setEdit(s);
                    setModal(true);
                  }}
                >
                  Edit
                </button>
              )}
            </div>
          </div>
        ))}

        {!rows.length && (
          <div className="empty-state">No suppliers added yet.</div>
        )}
      </div>

      {modal && (
        <Modal
          title={edit ? 'Edit supplier' : 'Add supplier'}
          onClose={() => setModal(false)}
        >
          <form className="form-grid" onSubmit={save}>
            <Field label="Supplier name">
              <input name="name" defaultValue={edit?.name} required />
            </Field>

            <Field label="Email">
              <input
                name="email"
                type="email"
                defaultValue={edit?.email}
              />
            </Field>

            <Field label="Phone">
              <input name="phone" defaultValue={edit?.phone} />
            </Field>

            <Field label="Address">
              <input name="address" defaultValue={edit?.address} />
            </Field>

            <div className="form-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button className="btn primary">Save supplier</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Purchases({ user }: { user: User }) {
  const [rows, setRows] = useState<any[]>([]);
  const [sup, setSup] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () =>
    Promise.all([
      api.get('/purchases'),
      api.get('/suppliers'),
      api.get('/products')
    ])
      .then(([a, b, c]) => {
        setRows(a.data);
        setSup(b.data);
        setProducts(c.data);
      })
      .catch((e) => setMsg(errorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const f = new FormData(e.currentTarget);
    const ids = f.getAll('productId');
    const qty = f.getAll('quantity');
    const cost = f.getAll('unitCost');

    const items = ids
      .map((id, i) => ({
        productId: id,
        quantity: Number(qty[i]),
        unitCost: Number(cost[i])
      }))
      .filter((i) => i.productId);

    try {
      await api.post('/purchases', {
        supplierId: f.get('supplierId'),
        notes: f.get('notes'),
        items
      });

      setModal(false);
      load();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  const act = async (id: string, action: string) => {
    try {
      await api.post(`/purchases/${id}/${action}`);
      load();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  return (
    <>
      <PageHead
        eyebrow="PROCUREMENT"
        title="Purchase orders"
        desc="Create purchase orders and receive stock directly into inventory."
        action={
          user.role === 'ADMIN' ? (
            <button className="btn primary" onClick={() => setModal(true)}>
              <Plus size={16} /> New purchase order
            </button>
          ) : null
        }
      />

      {msg && <div className="alert error">{msg}</div>}

      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>REFERENCE</th>
                <th>SUPPLIER</th>
                <th>ITEMS</th>
                <th>TOTAL</th>
                <th>CREATED</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className="mono">{p.reference}</td>
                  <td>
                    <b>{p.supplier?.name}</b>
                  </td>
                  <td>{p.items?.length}</td>
                  <td className="amount">
                    ₹{Number(p.total).toLocaleString('en-IN')}
                  </td>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Status value={p.status} />
                  </td>
                  <td>
                    {user.role === 'ADMIN' && p.status === 'DRAFT' && (
                      <>
                        <button
                          className="small-action"
                          onClick={() => act(p.id, 'receive')}
                        >
                          Receive
                        </button>
                        <button
                          className="small-action danger-text"
                          onClick={() => act(p.id, 'cancel')}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!rows.length && (
            <div className="empty-state">No purchase orders yet.</div>
          )}
        </div>
      </div>

      {modal && (
        <Modal
          title="Create purchase order"
          onClose={() => setModal(false)}
        >
          <form className="form-grid" onSubmit={save}>
            <Field label="Supplier">
              <select name="supplierId" required>
                <option value="">Select supplier</option>
                {sup.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Notes">
              <input name="notes" />
            </Field>

            <div className="form-section-title">Purchase line items</div>

            {[0, 1].map((i) => (
              <div className="line-item" key={i}>
                <Field label={`Product ${i + 1}`}>
                  <select name="productId" required={i === 0}>
                    <option value="">Select product</option>
                    {products.filter((p) => p.active).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Qty">
                  <input
                    name="quantity"
                    type="number"
                    min="1"
                    defaultValue="1"
                    required={i === 0}
                  />
                </Field>

                <Field label="Unit cost">
                  <input
                    name="unitCost"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue="0"
                    required={i === 0}
                  />
                </Field>
              </div>
            ))}

            <small className="muted">
              Second line item is optional; leave it unselected to ignore.
            </small>

            <div className="form-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button className="btn primary">Create draft</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Orders() {
  const [rows, setRows] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () =>
    Promise.all([
      api.get('/orders'),
      api.get('/products')
    ])
      .then(([a, b]) => {
        setRows(a.data);
        setProducts(b.data);
      })
      .catch((e) => setMsg(errorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const f = new FormData(e.currentTarget);
    const ids = f.getAll('productId');
    const qty = f.getAll('quantity');

    const items = ids
      .map((id, i) => ({
        productId: id,
        quantity: Number(qty[i])
      }))
      .filter((i) => i.productId);

    try {
      await api.post(
        '/orders',
        {
          customerName: f.get('customerName'),
          customerEmail: f.get('customerEmail'),
          items
        },
        {
          headers: {
            'Idempotency-Key': crypto.randomUUID()
          }
        }
      );

      setModal(false);
      load();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  const status = async (id: string, s: string) => {
    try {
      await api.post(`/orders/${id}/status`, { status: s });
      load();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  return (
    <>
      <PageHead
        eyebrow="CUSTOMER OPERATIONS"
        title="Orders"
        desc="Create customer orders and manage their fulfillment lifecycle."
        action={
          <button className="btn primary" onClick={() => setModal(true)}>
            <Plus size={16} /> Create order
          </button>
        }
      />

      {msg && <div className="alert error">{msg}</div>}

      <div className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ORDER</th>
                <th>CUSTOMER</th>
                <th>ITEMS</th>
                <th>ORDER VALUE</th>
                <th>DATE</th>
                <th>STATUS</th>
                <th>NEXT ACTION</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td className="mono">{o.orderNumber}</td>
                  <td>
                    <b>{o.customerName}</b>
                    <small className="cell-sub">{o.customerEmail || ''}</small>
                  </td>
                  <td>{o.items?.length} products</td>
                  <td className="amount">
                    ₹{Number(o.total).toLocaleString('en-IN')}
                  </td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Status value={o.status} />
                  </td>
                  <td>
                    {o.status === 'PENDING' && (
                      <button
                        className="small-action"
                        onClick={() => status(o.id, 'CONFIRMED')}
                      >
                        Confirm
                      </button>
                    )}

                    {o.status === 'CONFIRMED' && (
                      <button
                        className="small-action"
                        onClick={() => status(o.id, 'FULFILLED')}
                      >
                        Fulfill
                      </button>
                    )}

                    {['PENDING', 'CONFIRMED'].includes(o.status) && (
                      <button
                        className="small-action danger-text"
                        onClick={() => status(o.id, 'CANCELLED')}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!rows.length && (
            <div className="empty-state">No customer orders yet.</div>
          )}
        </div>
      </div>

      {modal && (
        <Modal
          title="Create customer order"
          onClose={() => setModal(false)}
        >
          <form className="form-grid" onSubmit={save}>
            <Field label="Customer name">
              <input name="customerName" required minLength={2} />
            </Field>

            <Field label="Customer email">
              <input name="customerEmail" type="email" />
            </Field>

            <div className="form-section-title">Order items</div>

            {[0, 1, 2].map((i) => (
              <div className="line-item" key={i}>
                <Field label={`Product ${i + 1}`}>
                  <select name="productId" required={i === 0}>
                    <option value="">Select product</option>
                    {products.filter((p) => p.active && p.stock > 0).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} · {p.stock} available
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Quantity">
                  <input
                    name="quantity"
                    type="number"
                    min="1"
                    defaultValue="1"
                    required={i === 0}
                  />
                </Field>
              </div>
            ))}

            <small className="muted">
              Leave optional product rows unselected. Stock is reserved
              immediately when the order is created.
            </small>

            <div className="form-actions">
              <button
                type="button"
                className="btn secondary"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button className="btn primary">Create order</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Assistant() {
  const [question, setQuestion] = useState(
    'Which products should I reorder first?'
  );
  const [answer, setAnswer] = useState('');
  const [source, setSource] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const ask = async (q = question) => {
    if (!q.trim()) return;

    setQuestion(q);
    setBusy(true);
    setErr('');
    setAnswer('');

    try {
      const { data } = await api.post('/ai/ask', {
        question: q
      });

      setAnswer(data.answer);
      setSource(data.source);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const prompts = [
    'Which products should I reorder first?',
    'Analyze my current inventory.',
    'Which products have the highest sales?',
    'What inventory risks should I pay attention to?'
  ];

  return (
    <>
      <PageHead
        eyebrow="INTELLIGENCE LAYER"
        title="AI Inventory Assistant"
        desc="Ask questions about your live inventory and get data-grounded recommendations."
      />

      <div className="ai-layout">
        <div className="ai-main panel">
          <div className="ai-orb">
            <BrainCircuit size={28} />
          </div>

          <div className="ai-intro">
            <h2>Your inventory, understood.</h2>
            <p>
              Ask a business question. The assistant reads your current
              product, stock and order records. It cannot change business data.
            </p>
          </div>

          <div className="prompt-chips">
            {prompts.map((p) => (
              <button key={p} onClick={() => ask(p)}>
                {p}
              </button>
            ))}
          </div>

          <div className="ai-input">
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about stock, sales or replenishment…"
              rows={3}
            />

            <button
              className="btn primary"
              onClick={() => ask()}
              disabled={busy}
            >
              <BrainCircuit size={16} />
              {busy ? 'Analyzing…' : 'Ask assistant'}
            </button>
          </div>

          {err && <div className="alert error">{err}</div>}

          {busy && (
            <div className="loading">Reviewing live inventory records…</div>
          )}

          {answer && (
            <div className="ai-answer">
              <div className="answer-head">
                <span>
                  <CheckCircle2 size={16} /> Analysis complete
                </span>
                <span className="tag">
                  {source === 'openai'
                    ? 'AI GENERATED'
                    : 'LOCAL DATA ANALYSIS'}
                </span>
              </div>

              <p>{answer}</p>
              <small>Based on current application records · Advisory only</small>
            </div>
          )}
        </div>

        <aside className="ai-aside">
          <div className="panel">
            <div className="panel-head">
              <h3>What I can help with</h3>
            </div>

            {[
              ['↗', 'Replenishment', 'Prioritize products that need restocking.'],
              ['▤', 'Inventory health', 'Summarize stock levels and risk.'],
              ['⌁', 'Sales patterns', 'Identify top sellers from recorded orders.'],
              ['?', 'Business questions', 'Answer using your application data.']
            ].map(([ic, t, d]) => (
              <div className="capability" key={t}>
                <span>{ic}</span>
                <div>
                  <b>{t}</b>
                  <small>{d}</small>
                </div>
              </div>
            ))}
          </div>

          <div className="notice-card">
            <AlertTriangle size={17} />
            <div>
              <b>Data integrity first</b>
              <p>
                The assistant is read-only. If AI services are unavailable,
                local analysis keeps working. Missing sales history is reported
                honestly.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

export default App;
