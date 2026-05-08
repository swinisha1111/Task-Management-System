import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TaskCard, Task } from './TaskCard';
import { TaskModal } from './TaskModal';
import { NotificationPanel } from './NotificationPanel';
import {
  Search,
  Plus,
  Filter,
  TrendingUp,
  CheckCircle2,
  Clock,
  Calendar as CalendarIcon,
  User,
  ChevronDown,
} from 'lucide-react';

const SAMPLE_TASKS: Task[] = [
  {
    id: '1',
    title: 'Complete project proposal',
    description: 'Finalize the Q2 project proposal and send it to the team for review',
    completed: true,
    priority: 'high',
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    createdAt: Date.now() - 86400000 * 2,
    category: 'Work',
  },
  {
    id: '2',
    title: 'Review pull requests',
    description: 'Check and approve pending PRs from the development team',
    completed: false,
    priority: 'high',
    dueDate: new Date().toISOString().split('T')[0],
    createdAt: Date.now() - 86400000,
    category: 'Development',
  },
  {
    id: '3',
    title: 'Update documentation',
    description: 'Add new API endpoints to the developer documentation',
    completed: false,
    priority: 'medium',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    createdAt: Date.now() - 43200000,
    category: 'Development',
  },
  {
    id: '4',
    title: 'Schedule team meeting',
    description: 'Organize sprint planning meeting for next week',
    completed: true,
    priority: 'medium',
    dueDate: new Date(Date.now() - 172800000).toISOString().split('T')[0],
    createdAt: Date.now() - 172800000,
    category: 'Work',
  },
  {
    id: '5',
    title: 'Fix responsive design issues',
    description: 'Address mobile layout problems on the dashboard page',
    completed: false,
    priority: 'high',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    createdAt: Date.now() - 7200000,
    category: 'Development',
  },
  {
    id: '6',
    title: 'Prepare presentation slides',
    description: 'Create slides for the client demo on Friday',
    completed: false,
    priority: 'medium',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    createdAt: Date.now() - 3600000,
    category: 'Work',
  },
  {
    id: '7',
    title: 'Database backup verification',
    description: 'Verify automated backup system is working correctly',
    completed: true,
    priority: 'low',
    dueDate: new Date(Date.now() - 259200000).toISOString().split('T')[0],
    createdAt: Date.now() - 259200000,
    category: 'Maintenance',
  },
  {
    id: '8',
    title: 'User testing feedback analysis',
    description: 'Review and categorize feedback from beta users',
    completed: false,
    priority: 'medium',
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    createdAt: Date.now() - 1800000,
    category: 'Research',
  },
];

export function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeView, setActiveView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const navigate = useNavigate();

  const userEmail = localStorage.getItem('userEmail') || 'user@example.com';
  const userName = localStorage.getItem('userName') || 'John Doe';

  useEffect(() => {
    const savedTasks = localStorage.getItem('appTasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    } else {
      setTasks(SAMPLE_TASKS);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('appTasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    navigate('/login');
  };

  const handleAddTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    setTasks([newTask, ...tasks]);
  };

  const handleEditTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    if (!editingTask) return;
    setTasks(
      tasks.map((task) =>
        task.id === editingTask.id
          ? { ...taskData, id: task.id, createdAt: task.createdAt }
          : task
      )
    );
    setEditingTask(null);
  };

  const handleToggleTask = (id: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority =
      filterPriority === 'all' || task.priority === filterPriority;

    let matchesView = true;
    if (activeView === 'pending') matchesView = !task.completed;
    if (activeView === 'completed') matchesView = task.completed;
    if (activeView === 'important') matchesView = task.priority === 'high';

    return matchesSearch && matchesPriority && matchesView;
  });

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
    overdue: tasks.filter(
      (t) => !t.completed && new Date(t.dueDate) < new Date()
    ).length,
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        activeView={activeView}
        onViewChange={setActiveView}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 ml-6">
            <div className="relative">
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Filter className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">
                  {filterPriority === 'all' ? 'All Priority' : filterPriority.charAt(0).toUpperCase() + filterPriority.slice(1)}
                </span>
              </button>
            </div>

            <NotificationPanel />

            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-3 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <ChevronDown className="w-4 h-4 text-gray-600" />
              </button>

              {showUserMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowUserMenu(false)}
                  />
                  <div className="absolute right-0 top-12 z-50 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-semibold text-gray-900">{userName}</p>
                      <p className="text-sm text-gray-500">{userEmail}</p>
                    </div>
                    <button className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3">
                      <User className="w-4 h-4" />
                      Profile Settings
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {activeView === 'dashboard' && 'Dashboard'}
                {activeView === 'all' && 'All Tasks'}
                {activeView === 'pending' && 'Pending Tasks'}
                {activeView === 'completed' && 'Completed Tasks'}
                {activeView === 'important' && 'Important Tasks'}
                {activeView === 'calendar' && 'Calendar View'}
              </h1>
              <p className="text-gray-600">
                Manage your tasks and stay productive
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {stats.total}
                </p>
                <p className="text-sm text-gray-600">Total Tasks</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {stats.pending}
                </p>
                <p className="text-sm text-gray-600">Pending</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {stats.completed}
                </p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <CalendarIcon className="w-6 h-6 text-red-600" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {stats.overdue}
                </p>
                <p className="text-sm text-gray-600">Overdue</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Tasks</h2>
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
              >
                <Plus className="w-5 h-5" />
                New Task
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredTasks.length === 0 ? (
                <div className="col-span-full bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <CheckCircle2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No tasks found</p>
                  <p className="text-gray-400 text-sm mt-2">
                    Create a new task to get started
                  </p>
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggle={handleToggleTask}
                    onDelete={handleDeleteTask}
                    onEdit={openEditModal}
                  />
                ))
              )}
            </div>
          </div>
        </main>
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={editingTask ? handleEditTask : handleAddTask}
        editTask={editingTask}
      />
    </div>
  );
}
