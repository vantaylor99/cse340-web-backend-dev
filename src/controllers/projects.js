import { getProjectDetails, getUpcomingProjects, createProject, updateProject, addVolunteerToProject, checkIfIsVolunteering, removeVolunteerFromProject } from "../models/projects.js";
import { getAllCategoriesForProject } from "../models/categories.js";
import { getAllOrganizations } from "../models/organizations.js";
import { body, validationResult } from "express-validator";
const NUMBER_OF_UPCOMING_PROJECTS = 5

const projectValidation = [
    body('title')
        .trim()
        .notEmpty().withMessage('Title is required')
        .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
    body('description')
        .trim()
        .notEmpty().withMessage('Description is required')
        .isLength({ max: 999 }).withMessage('Description must be less than 1000 characters'),
    body('location')
        .trim()
        .notEmpty().withMessage('Location is required')
        .isLength({ max: 199 }).withMessage('Location must be less than 200 characters'),
    body('date')
        .notEmpty().withMessage('Date is required')
        .isDate().withMessage('Date must be a valid date'),
    body('organizationId')
        .notEmpty().withMessage('Organization is required')
        .isInt().withMessage('Organization must be a valid integer')
];

const showProjectsPage = async (req, res) => {

    const upcomingProjects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
    const title = 'Upcoming Service Projects';

    res.render('projects', { title, projects: upcomingProjects })
};

const showProjectDetailsPage = async (req, res) => {
    const projectId = req.params.projectId;
    const projectDetails = await getProjectDetails(projectId);
    const projectCategories = await getAllCategoriesForProject(projectId);
    const title = 'Project Details'

    let isVolunteering = false;

    if (req.session.user) {
        const userId = req.session.user.user_id;
        isVolunteering = await checkIfIsVolunteering(projectId, userId)
    };


    res.render('project', {
        title,
        project: projectDetails,
        categories: projectCategories,
        isVolunteering
    })
}

const showNewProjectForm = async (req, res) => {
    const allOrganizations = await getAllOrganizations();
    const title = 'New Project Form'

    res.render('new-project', {
        title,
        organizations: allOrganizations
    });

}

const processNewProjectForm = async (req, res) => {
    const { title, description, location, date, organizationId } = req.body
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        // Validation failed - loop through errors
        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    try {
        await createProject(title, description, location, date, organizationId);
        req.flash('success', `Successfully created project: ${title}`);
        res.redirect('/projects');
    } catch (error) {
        console.error('Error creating new project:', error)
        req.flash('error', `There was an error creating service project: ${title}`);
        res.redirect('/new-project');
    }
}


const showEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);
    const organizations = await getAllOrganizations();

    const title = `Edit Project: ${projectDetails.title}`
    res.render('edit-project', { title, projectDetails, organizations });
}

const processEditProjectForm = async (req, res) => {

    const projectId = req.params.id
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });
        return res.redirect(`/edit-project/${projectId}`);
    }

    const { organizationId, title, description, location, date } = req.body;
    await updateProject(projectId, organizationId, title, description, location, date);
    req.flash('success', `Project "${title}" Updated`);
    res.redirect(`/project/${projectId}`);
};


const processAddVolunteerToProject = async (req, res) => {
    const projectId = req.params.projectId;
    const userId = req.session.user.user_id;

    try {
        const project = await getProjectDetails(projectId);
        if (!project) {
            throw new Error('Project not found');
        }
        const isVolunteering = await checkIfIsVolunteering(projectId, userId);

        if (isVolunteering) {
            req.flash('success', `You are already volunteering for "${project.title}".`);
        } else {
            const results = await addVolunteerToProject(projectId, userId);
            if (!results) {
                req.flash('error', `Unable to sign up to volunteer for "${project.title}".`);
            } else {
                req.flash('success', `You have successfully signed up to volunteer for "${project.title}".`);
            }
        }
    } catch (error) {
        console.error('Error adding volunteer signup:', error);
        req.flash('error', 'There was an error adding your volunteer signup. Please try again.');
    }

    return res.redirect(`/project/${projectId}`);
};

const processRemoveVolunteerFromProject = async (req, res) => {
    const projectId = req.params.projectId;
    const userId = req.session.user.user_id;
    let redirectUrl = `/project/${projectId}`

    if (req.body.returnTo === 'dashboard') {
        redirectUrl = '/dashboard';
    }


    try {
        const project = await getProjectDetails(projectId);
        if (!project) {
            throw new Error('Project not found');
        }
        const results = await removeVolunteerFromProject(projectId, userId);
        if (!results) {
            req.flash('success', `You are not currently volunteering for "${project.title}".`);
        } else {
            req.flash('success', `You have successfully canceled your signup to volunteer for "${project.title}".`);
        }
    } catch (error) {
        console.error('Error removing volunteer signup:', error);
        req.flash('error', 'There was an error removing your volunteer signup. Please try again.');
    }

    return res.redirect(redirectUrl);
};

export { showProjectsPage, showProjectDetailsPage, showNewProjectForm, processNewProjectForm, projectValidation, showEditProjectForm, processEditProjectForm, processAddVolunteerToProject, processRemoveVolunteerFromProject }
