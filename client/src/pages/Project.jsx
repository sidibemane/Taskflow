import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  UserPlus,
  Flag
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';

const Project = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    assignedToId: '',
  });

  const [memberEmail, setMemberEmail] = useState('');

  useEffect(() => {
    loadProjectData();
  }, [id]);

  const loadProjectData = async () => {
    try {
      setLoading(true);
      const [projectData, tasksData] = await Promise.all([
        projectService.getById(id),
        taskService.getByProject(id),
      ]);
      setProject(projectData);
      setTasks(tasksData);
    } catch (error) {
      toast.error('❌ Erreur lors du chargement');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!taskForm.title.trim()) {
      toast.error('❌ Le titre est requis');
      return;
    }

    try {
      const taskData = {
        ...taskForm,
        projectId: id,
        assignedToId: taskForm.assignedToId || null,
      };

      if (editingTask) {
        const updated = await taskService.update(editingTask.id, taskData);
        setTasks(tasks.map(t => t.id === updated.id ? updated : t));
        toast.success('✅ Tâche modifiée');
      } else {
        const created = await taskService.create(taskData);
        setTasks([created, ...tasks]);
        toast.success('🎉 Tâche créée');
      }

      closeTaskModal();
    } catch (error) {
      toast.error(error.response?.data?.error || '❌ Erreur');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      const updated = await taskService.update(taskId, { status: newStatus });
      setTasks(tasks.map(t => t.id === updated.id ? updated : t));
      toast.success('✅ Statut mis à jour');
    } catch (error) {
      toast.error('❌ Erreur');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('🗑️ Supprimer cette tâche ?')) return;

    try {
      await taskService.delete(taskId);
      setTasks(tasks.filter(t => t.id !== taskId));
      toast.success('✅ Tâche supprimée');
    } catch (error) {
      toast.error('❌ Erreur');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();

    if (!memberEmail.trim()) {
      toast.error('❌ Email requis');
      return;
    }

    try {
      await projectService.addMember(id, memberEmail);
      toast.success('✅ Membre ajouté');
      setIsMemberModalOpen(false);
      setMemberEmail('');
      loadProjectData();
    } catch (error) {
      toast.error(error.response?.data?.error || '❌ Erreur');
    }
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : '',
      assignedToId: task.assignedToId || '',
    });
    setIsTaskModalOpen(true);
  };

  const closeTaskModal = () => {
    setIsTaskModalOpen(false);
    setEditingTask(null);
    setTaskForm({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      assignedToId: '',
    });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'from-red-400 to-red-600';
      case 'medium': return 'from-yellow-400 to-yellow-600';
      case 'low': return 'from-green-400 to-green-600';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 'high': return 'Haute';
      case 'medium': return 'Moyenne';
      case 'low': return 'Basse';
      default: return priority;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-5rem)]">
          <div className="w-20 h-20 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  const tasksByStatus = {
    todo: tasks.filter(t => t.status === 'todo'),
    in_progress: tasks.filter(t => t.status === 'in_progress'),
    done: tasks.filter(t => t.status === 'done'),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* === HEADER === */}
        <div className="mb-8 animate-fade-in">
          <button
            onClick={() => navigate('/dashboard')}
            className="group mb-6 flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl hover:bg-white transition-all duration-300 shadow-md hover:shadow-lg"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Retour aux projets</span>
          </button>

          <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/50">
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
              <div className="flex-1">
                <h1 className="text-4xl font-bold gradient-text mb-3">{project.name}</h1>

                {project.description && (
                  <p className="text-gray-600 text-lg mb-4">{project.description}</p>
                )}

                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 rounded-lg">
                    <span className="font-medium text-blue-700">
                      Créé par {project.owner.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-1 bg-purple-100 rounded-lg">
                    <span className="font-medium text-purple-700">
                      {project.members?.length || 0} membre(s)
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setIsMemberModalOpen(true)}
                  className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-700 transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  <UserPlus size={20} className="group-hover:rotate-12 transition-transform" />
                  Ajouter
                </button>

                <button
                  onClick={() => setIsTaskModalOpen(true)}
                  className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  <Plus size={20} className="group-hover:rotate-90 transition-transform" />
                  Nouvelle Tâche
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* === KANBAN BOARD === */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <KanbanColumn
            title="À faire"
            icon={<Circle size={20} />}
            color="gray"
            tasks={tasksByStatus.todo}
            onEditTask={openEditTask}
            onDeleteTask={handleDeleteTask}
            onStatusChange={handleUpdateTaskStatus}
            getPriorityColor={getPriorityColor}
            getPriorityLabel={getPriorityLabel}
          />

          <KanbanColumn
            title="En cours"
            icon={<Clock size={20} />}
            color="blue"
            tasks={tasksByStatus.in_progress}
            onEditTask={openEditTask}
            onDeleteTask={handleDeleteTask}
            onStatusChange={handleUpdateTaskStatus}
            getPriorityColor={getPriorityColor}
            getPriorityLabel={getPriorityLabel}
          />

          <KanbanColumn
            title="Terminé"
            icon={<CheckCircle2 size={20} />}
            color="green"
            tasks={tasksByStatus.done}
            onEditTask={openEditTask}
            onDeleteTask={handleDeleteTask}
            onStatusChange={handleUpdateTaskStatus}
            getPriorityColor={getPriorityColor}
            getPriorityLabel={getPriorityLabel}
          />
        </div>
      </div>

      {/* === MODAL : TÂCHE === */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={closeTaskModal}
        title={editingTask ? '✏️ Modifier la tâche' : '✨ Créer une tâche'}
      >
        <form onSubmit={handleCreateTask} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Titre <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              required
              className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl
                focus:outline-none focus:border-purple-500"
              placeholder="Ex: Créer la page d'accueil"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>

            <textarea
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl
                focus:outline-none focus:border-purple-500 resize-none"
              placeholder="Détails de la tâche..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Priorité
              </label>

              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl
                  focus:outline-none focus:border-purple-500"
              >
                <option value="low">🟢 Basse</option>
                <option value="medium">🟡 Moyenne</option>
                <option value="high">🔴 Haute</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Date limite
              </label>

              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl
                  focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Assigner à
            </label>

            <select
              value={taskForm.assignedToId}
              onChange={(e) => setTaskForm({ ...taskForm, assignedToId: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl
                focus:outline-none focus:border-purple-500"
            >
              <option value="">Non assigné</option>

              <option value={project.owner.id}>
                {project.owner.name} (Propriétaire)
              </option>

              {project.members?.map(member => (
                <option key={member.user.id} value={member.user.id}>
                  {member.user.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={closeTaskModal}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl
                font-semibold hover:bg-gray-200 transition-all"
            >
              Annuler
            </button>

            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600
                text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700
                transform hover:scale-105 transition-all shadow-lg"
            >
              {editingTask ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* === MODAL : AJOUT MEMBRE === */}
      <Modal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
        title="👥 Ajouter un membre"
      >
        <form onSubmit={handleAddMember} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email du membre <span className="text-red-500">*</span>
            </label>

            <input
              type="email"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              required
              placeholder="membre@example.com"
              className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl
                focus:outline-none focus:border-purple-500"
            />

            <p className="text-sm text-gray-500 mt-2">
              💡 L'utilisateur doit avoir un compte TaskFlow
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsMemberModalOpen(false)}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold
                hover:bg-gray-200 transition-all"
            >
              Annuler
            </button>

            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600
                text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-700
                transform hover:scale-105 transition-all shadow-lg"
            >
              Ajouter
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

/* =====================================================
      KANBAN COLUMN COMPONENT
===================================================== */
const KanbanColumn = ({
  title,
  icon,
  color,
  tasks,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  getPriorityColor,
  getPriorityLabel
}) => {

  const bgColors = {
    gray: 'bg-gray-100 border-gray-300',
    blue: 'bg-blue-100 border-blue-300',
    green: 'bg-green-100 border-green-300'
  };

  const textColors = {
    gray: 'text-gray-700',
    blue: 'text-blue-700',
    green: 'text-green-700'
  };

  return (
    <div className="flex flex-col h-full">
      <div className={`${bgColors[color]} border-2 rounded-2xl p-4 mb-4 backdrop-blur-sm`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`${textColors[color]}`}>{icon}</div>
            <h3 className={`font-bold text-lg ${textColors[color]}`}>{title}</h3>
          </div>

          <span className={`px-3 py-1 rounded-full text-sm font-bold ${bgColors[color]} ${textColors[color]}`}>
            {tasks.length}
          </span>
        </div>
      </div>

      <div
        className="flex-1 space-y-4 overflow-y-auto pr-2"
        style={{ maxHeight: "calc(100vh - 400px)" }}
      >
        {tasks.length === 0 ? (
          <div className="bg-white/50 backdrop-blur-sm rounded-xl p-8 text-center border-2 border-dashed border-gray-300">
            <p className="text-gray-400 font-medium">Aucune tâche</p>
          </div>
        ) : (
          tasks.map((task, index) => (
            <TaskCard
              key={task.id}
              task={task}
              index={index}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onStatusChange={onStatusChange}
              getPriorityColor={getPriorityColor}
              getPriorityLabel={getPriorityLabel}
            />
          ))
        )}
      </div>
    </div>
  );
};

/* =====================================================
      TASK CARD COMPONENT
===================================================== */
const TaskCard = ({
  task,
  index,
  onEdit,
  onDelete,
  onStatusChange,
  getPriorityColor,
  getPriorityLabel
}) => {
  return (
    <div
      className="group bg-white/90 backdrop-blur-sm rounded-xl p-5 shadow-md hover:shadow-xl transition-all duration-300 border border-white/50 cursor-pointer animate-scale-in"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="space-y-3">

        {/* HEADER */}
        <div className="flex justify-between items-start gap-3">
          <h4 className="font-bold text-gray-900 flex-1 leading-tight">{task.title}</h4>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 hover:scale-110 transform"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* DESCRIPTION */}
        {task.description && (
          <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* PRIORITÉ */}
        <div className="flex items-center gap-2">
          <Flag size={14} />
          <span
            className={`inline-flex items-center px-2 py-1 rounded-lg text-xs font-bold text-white bg-gradient-to-r ${getPriorityColor(task.priority)}`}
          >
            {getPriorityLabel(task.priority)}
          </span>
        </div>

        {/* DATE */}
        {task.dueDate && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <AlertCircle size={14} />
            <span>{format(new Date(task.dueDate), 'dd MMM yyyy', { locale: fr })}</span>
          </div>
        )}

        {/* ASSIGNÉ À */}
        {task.assignedTo && (
          <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
              {task.assignedTo.name[0].toUpperCase()}
            </div>
            <span className="text-sm font-medium text-gray-700">
              {task.assignedTo.name}
            </span>
          </div>
        )}

        {/* ACTIONS */}
        <div className="flex gap-2 pt-3 border-t border-gray-200">
          <select
            value={task.status}
            onChange={(e) => {
              e.stopPropagation();
              onStatusChange(task.id, e.target.value);
            }}
            className="flex-1 px-3 py-2 text-sm border-2 border-gray-200 rounded-lg
              bg-white focus:outline-none focus:border-purple-500 font-medium"
          >
            <option value="todo">📋 À faire</option>
            <option value="in_progress">⏳ En cours</option>
            <option value="done">✅ Terminé</option>
          </select>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all"
          >
            ✏️
          </button>
        </div>
      </div>
    </div>
  );
};

export default Project;
