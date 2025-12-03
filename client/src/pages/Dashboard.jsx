import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FolderOpen, Users, Calendar, Sparkles, TrendingUp, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { projectService } from '../services/projectService';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const navigate = useNavigate();

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await projectService.getAll();
      setProjects(data);
    } catch (error) {
      toast.error(' Erreur lors du chargement');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    
    if (!newProject.name.trim()) {
      toast.error(' Le nom du projet est requis');
      return;
    }

    try {
      const created = await projectService.create(newProject);
      setProjects([created, ...projects]);
      toast.success('🎉 Projet créé avec succès !');
      setIsModalOpen(false);
      setNewProject({ name: '', description: '' });
    } catch (error) {
      toast.error(error.response?.data?.error || ' Erreur');
    }
  };

  const handleDeleteProject = async (projectId, e) => {
    e.stopPropagation();
    
    if (!window.confirm('🗑️ Supprimer ce projet ?')) {
      return;
    }

    try {
      await projectService.delete(projectId);
      setProjects(projects.filter(p => p.id !== projectId));
      toast.success('✅ Projet supprimé');
    } catch (error) {
      toast.error('❌ Erreur lors de la suppression');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-5rem)]">
          <div className="text-center">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto"></div>
              <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-purple-600" size={32} />
            </div>
            <p className="mt-6 text-gray-600 font-medium text-lg">Chargement de vos projets...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header avec statistiques */}
        <div className="mb-12 animate-fade-in">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
            <div>
              <h1 className="text-5xl font-bold mb-3">
                <span className="gradient-text">Mes Projets</span>
              </h1>
              <p className="text-gray-600 text-lg">
                Gérez vos projets avec style et efficacité⚡
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="group bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:from-blue-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-2xl flex items-center gap-3"
            >
              <Plus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
              Nouveau Projet
            </button>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-4 rounded-xl">
                  <FolderOpen className="text-white" size={28} />
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">Total Projets</p>
                  <p className="text-3xl font-bold text-gray-900">{projects.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-br from-purple-400 to-purple-600 p-4 rounded-xl">
                  <TrendingUp className="text-white" size={28} />
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">En cours</p>
                  <p className="text-3xl font-bold text-gray-900">{projects.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-br from-pink-400 to-pink-600 p-4 rounded-xl">
                  <Clock className="text-white" size={28} />
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">Tâches</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {projects.reduce((sum, p) => sum + (p._count?.tasks || 0), 0)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Liste des projets */}
        {projects.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mb-6 animate-float">
              <FolderOpen size={64} className="text-purple-600" />
            </div>
            <h3 className="text-3xl font-bold text-gray-800 mb-4">
              Aucun projet pour le moment
            </h3>
            <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
              Créez votre premier projet et commencez à organiser vos tâches efficacement
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:from-blue-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg inline-flex items-center gap-3"
            >
              <Plus size={24} />
              Créer mon premier projet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {projects.map((project, index) => (
              <div
                key={project.id}
                onClick={() => navigate(`/project/${project.id}`)}
                className="group relative bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer border border-white/50 overflow-hidden animate-scale-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Gradient animé au survol */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 to-purple-400/0 group-hover:from-blue-400/10 group-hover:to-purple-400/10 transition-all duration-500"></div>
                
                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-purple-600 transition-all duration-300 line-clamp-1">
                        {project.name}
                      </h3>
                    </div>
                    <button
                      onClick={(e) => handleDeleteProject(project.id, e)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-red-500 hover:text-red-700 hover:scale-110 transform p-2 rounded-lg hover:bg-red-50"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Description */}
                  {project.description && (
                    <p className="text-gray-600 mb-6 line-clamp-2 text-sm leading-relaxed">
                      {project.description}
                    </p>
                  )}

                  {/* Stats */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-2 text-gray-600">
                      <div className="bg-blue-100 p-2 rounded-lg">
                        <Users size={16} className="text-blue-600" />
                      </div>
                      <span className="text-sm font-medium">{project.members?.length || 0} membre{project.members?.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <div className="bg-purple-100 p-2 rounded-lg">
                        <Calendar size={16} className="text-purple-600" />
                      </div>
                      <span className="text-sm font-medium">{project._count?.tasks || 0} tâche{project._count?.tasks !== 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  {/* Indicateur hover */}
                  <div className="mt-4 pt-4 border-t border-gray-200 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="flex items-center justify-center gap-2 text-purple-600 font-medium">
                      <span>Voir le projet</span>
                      <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Décoration */}
                <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Création Projet */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title=" 📁 Créer un nouveau projet"
      >
        <form onSubmit={handleCreateProject} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Nom du projet <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              placeholder="Ex: Refonte du site web"
              required
              className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all duration-300"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              placeholder="Décrivez votre projet..."
              rows={4}
              className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-all duration-300 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-300"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg"
            >
              Créer le projet
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Dashboard;