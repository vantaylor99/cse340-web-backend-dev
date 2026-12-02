import express from 'express';

import { showHomePage } from './controllers/index.js';
import { showOrganizationsPage, showOrganizationDetailsPage, showNewOrganizationForm, processNewOrganizationForm, organizationValidation, showEditOrganizationForm, processEditOrganizationForm } from './controllers/organizations.js';
import { showProjectsPage, showProjectDetailsPage, showNewProjectForm, processNewProjectForm, projectValidation, showEditProjectForm, processEditProjectForm, processAddVolunteerToProject, processRemoveVolunteerFromProject } from './controllers/projects.js';
import { processAssignCategoriesForm, processNewCategoryForm, showCategoriesPage, showCategoryDetailsPage, showEditCategoriesForm, showNewCategoryForm, categoryValidation, showEditCategoryForm, processEditCategoryForm } from './controllers/categories.js';
import { testErrorPage } from './controllers/errors.js';
import { displayAllUsers, processLoginForm, processLogout, processNewUserForm, requireLogin, requireRole, showDashboard, showLoginForm, showUserRegistrationForm } from './controllers/users.js';


const router = express.Router();

router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/new-organization', requireRole('admin'), showNewOrganizationForm);
// Route     to handle new organization form submission
router.post('/new-organization', requireRole('admin'), organizationValidation, processNewOrganizationForm);
router.get('/edit-organization/:id', requireRole('admin'), showEditOrganizationForm);
router.post('/edit-organization/:id', requireRole('admin'), organizationValidation, processEditOrganizationForm)
router.get('/projects/', showProjectsPage);
router.get('/project/:projectId', showProjectDetailsPage);
router.post('/project/:projectId/volunteer/add', requireLogin, processAddVolunteerToProject);
router.post('/project/:projectId/volunteer/remove', requireLogin, processRemoveVolunteerFromProject);
router.get('/new-project', requireRole('admin'), showNewProjectForm);
router.post('/new-project', requireRole('admin'), projectValidation, processNewProjectForm);
router.get('/edit-project/:id', requireRole('admin'), showEditProjectForm);
router.post('/edit-project/:id', requireRole('admin'), projectValidation, processEditProjectForm);
router.get('/categories', showCategoriesPage);
router.get('/category/:categoryId', showCategoryDetailsPage);
router.get('/new-category', requireRole('admin'), showNewCategoryForm);
router.post('/new-category', requireRole('admin'), categoryValidation, processNewCategoryForm);
router.get('/edit-category/:id', requireRole('admin'), showEditCategoryForm);
router.post('/edit-category/:id', requireRole('admin'), categoryValidation, processEditCategoryForm);
router.get('/assign-categories/:projectId', requireRole('admin'), showEditCategoriesForm);
router.post('/assign-categories/:projectId', requireRole('admin'), processAssignCategoriesForm)
router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/register', showUserRegistrationForm);
router.post('/register', processNewUserForm);
router.get('/login', showLoginForm);
router.post('/login', processLoginForm);
router.get('/logout', processLogout);
router.get('/dashboard', requireLogin, showDashboard)
router.post('/dashboard/project/:projectId/volunteer/remove', requireLogin, processRemoveVolunteerFromProject);
router.get('/admin-dashboard', requireRole('admin'), displayAllUsers);



// error-handling routes
router.get('/test-error', testErrorPage);

export default router;
