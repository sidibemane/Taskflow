import prisma from '../config/prisma.js';

// Obtenir tous les projets de l'utilisateur
export const getAllProjects = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { members: { some: { userId: userId } } }
        ]
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        _count: {
          select: { tasks: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(projects);
  } catch (error) {
    console.error('Erreur getAllProjects:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Obtenir un projet par ID
export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const project = await prisma.project.findFirst({
      where: {
        id,
        OR: [
          { ownerId: userId },
          { members: { some: { userId: userId } } }
        ]
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          }
        },
        tasks: {
          include: {
            assignedTo: {
              select: { id: true, name: true, email: true }
            }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });
    
    if (!project) {
      return res.status(404).json({ error: 'Projet non trouvé' });
    }
    
    res.json(project);
  } catch (error) {
    console.error('Erreur getProjectById:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Créer un projet
export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;
    const userId = req.user.id;
    
    if (!name) {
      return res.status(400).json({ error: 'Le nom du projet est requis' });
    }
    
    const project = await prisma.project.create({
      data: {
        name,
        description,
        ownerId: userId
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    
    res.status(201).json(project);
  } catch (error) {
    console.error('Erreur createProject:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Mettre à jour un projet
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;
    const userId = req.user.id;
    
    // Vérifier que l'utilisateur est le propriétaire
    const project = await prisma.project.findFirst({
      where: { id, ownerId: userId }
    });
    
    if (!project) {
      return res.status(403).json({ 
        error: 'Non autorisé ou projet non trouvé' 
      });
    }
    
    const updatedProject = await prisma.project.update({
      where: { id },
      data: { name, description },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    
    res.json(updatedProject);
  } catch (error) {
    console.error('Erreur updateProject:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Supprimer un projet
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Vérifier que l'utilisateur est le propriétaire
    const project = await prisma.project.findFirst({
      where: { id, ownerId: userId }
    });
    
    if (!project) {
      return res.status(403).json({ 
        error: 'Non autorisé ou projet non trouvé' 
      });
    }
    
    await prisma.project.delete({ where: { id } });
    
    res.json({ message: 'Projet supprimé avec succès' });
  } catch (error) {
    console.error('Erreur deleteProject:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Ajouter un membre au projet
export const addMember = async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;
    const userId = req.user.id;
    
    // Vérifier que l'utilisateur est le propriétaire
    const project = await prisma.project.findFirst({
      where: { id, ownerId: userId }
    });
    
    if (!project) {
      return res.status(403).json({ error: 'Non autorisé' });
    }
    
    // Trouver l'utilisateur à ajouter
    const userToAdd = await prisma.user.findUnique({
      where: { email }
    });
    
    if (!userToAdd) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }
    
    // Vérifier s'il est déjà membre
    const existingMember = await prisma.projectMember.findUnique({
      where: {
        projectId_userId: {
          projectId: id,
          userId: userToAdd.id
        }
      }
    });
    
    if (existingMember) {
      return res.status(400).json({ 
        error: 'Cet utilisateur est déjà membre du projet' 
      });
    }
    
    // Ajouter le membre
    const member = await prisma.projectMember.create({
      data: {
        projectId: id,
        userId: userToAdd.id,
        role: 'member'
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    
    res.status(201).json(member);
  } catch (error) {
    console.error('Erreur addMember:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};