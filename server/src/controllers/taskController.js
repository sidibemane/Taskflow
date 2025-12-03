import prisma from '../config/prisma.js';

// Obtenir toutes les tâches d'un projet
export const getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const userId = req.user.id;
    
    // Vérifier l'accès au projet
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: userId },
          { members: { some: { userId: userId } } }
        ]
      }
    });
    
    if (!project) {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    
    const tasks = await prisma.task.findMany({
      where: { projectId },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    res.json(tasks);
  } catch (error) {
    console.error('Erreur getTasksByProject:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Créer une tâche
export const createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate, projectId, assignedToId } = req.body;
    const userId = req.user.id;
    
    if (!title || !projectId) {
      return res.status(400).json({ 
        error: 'Titre et projet requis' 
      });
    }
    
    // Vérifier l'accès au projet
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { ownerId: userId },
          { members: { some: { userId: userId } } }
        ]
      }
    });
    
    if (!project) {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    
    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'medium',
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId,
        assignedToId,
        createdById: userId
      },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    
    res.status(201).json(task);
  } catch (error) {
    console.error('Erreur createTask:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Mettre à jour une tâche
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, priority, dueDate, assignedToId } = req.body;
    const userId = req.user.id;
    
    // Vérifier l'accès à la tâche
    const task = await prisma.task.findFirst({
      where: {
        id,
        project: {
          OR: [
            { ownerId: userId },
            { members: { some: { userId: userId } } }
          ]
        }
      }
    });
    
    if (!task) {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    
    const updatedTask = await prisma.task.update({
      where: { id },
      data: {
        title,
        description,
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate) : null,
        assignedToId
      },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true }
        },
        createdBy: {
          select: { id: true, name: true, email: true }
        }
      }
    });
    
    res.json(updatedTask);
  } catch (error) {
    console.error('Erreur updateTask:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

// Supprimer une tâche
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Vérifier l'accès
    const task = await prisma.task.findFirst({
      where: {
        id,
        project: {
          OR: [
            { ownerId: userId },
            { members: { some: { userId: userId } } }
          ]
        }
      }
    });
    
    if (!task) {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    
    await prisma.task.delete({ where: { id } });
    
    res.json({ message: 'Tâche supprimée avec succès' });
  } catch (error) {
    console.error('Erreur deleteTask:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};