import db from './db.js';

const getAllProjects = async () => {
    const query = `
        SELECT
            sp.project_id,
            sp.organization_id,
            sp.title,
            sp.description,
            sp.location,
            sp.date,
            o.name AS organization_name
        FROM public.service_projects AS sp
        LEFT JOIN public.organization AS o
            ON sp.organization_id = o.organization_id;
    `;

    const result = await db.query(query);

    return result.rows;
};

const getUpcomingProjects = async (number_of_projects) => {
    const query = `
        SELECT
            sp.project_id,
            sp.title,
            sp.description,
            sp.date,
            sp.location,
            sp.organization_id,
            o.name AS organization_name
        FROM public.service_projects AS sp
        LEFT JOIN public.organization AS o
            ON sp.organization_id = o.organization_id
        WHERE sp.date >= CURRENT_DATE
        ORDER BY sp.date ASC, sp.project_id ASC
        LIMIT $1;
    `;

    const queryParams = [number_of_projects];
    const result = await db.query(query, queryParams);
    return result.rows;
};


const getProjectDetails = async (id) => {
    const query = `
    SELECT
        sp.project_id,
        sp.title,
        sp.description,
        sp.date,
        sp.location,
        sp.organization_id,
        o.name AS organization_name
    FROM public.service_projects AS sp
    LEFT JOIN public.organization AS o
        ON sp.organization_id = o.organization_id
    WHERE sp.project_id = $1;
    `

    const queryParams = [id];
    const result = await db.query(query, queryParams);

    return result.rows[0];
}

const getProjectsByOrganizationId = async (organizationId) => {
    const query = `
        SELECT
          project_id,
          organization_id,
          title,
          description,
          location,
          date
        FROM service_projects
        WHERE organization_id = $1
        ORDER BY date;
      `;

    const queryParams = [organizationId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const createProject = async (title, description, location, date, organizationId) => {
    const query = `
    INSERT INTO service_projects (
        title,
        description,
        location,
        date,
        organization_id
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING project_id;
    `

    const queryParams = [title, description, location, date, organizationId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error("Failed to create project");
    }
    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new project with ID:', result.rows[0].project_id)
    }

    return result.rows[0].project_id;
}



const updateProject = async (projectId, organizationId, title, description, location, date) => {
    const query = `
        UPDATE service_projects
        SET organization_id = $2,
            title = $3,
            description = $4,
            location = $5,
            date = $6
        WHERE project_id = $1
        RETURNING project_id;
        `;

    const queryParams = [projectId, organizationId, title, description, location, date];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Project not found');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log(`Updated project with ID: ${projectId}`);
    }

    return result.rows[0].project_id;
};

const addVolunteerToProject = async (projectId, userId) => {
    const query = `
        INSERT INTO project_volunteers (
        project_id,
        user_id
        )
        VALUES ($1, $2)
        RETURNING *
    `

    const queryParams = [projectId, userId]
    const result = await db.query(query, queryParams);
    return result.rows[0];

}

const removeVolunteerFromProject = async (projectId, userId) => {
    const query = `
        DELETE FROM project_volunteers
        WHERE project_id = $1 AND user_id = $2
        RETURNING *;
    `

    const queryParams = [projectId, userId]
    const result = await db.query(query, queryParams);
    return result.rows[0];
}

const getAllProjectsForUser = async (userId) => {
    const query = `
        SELECT sp.*
        FROM project_volunteers AS pv
        JOIN service_projects AS sp
            ON sp.project_id = pv.project_id
        WHERE pv.user_id = $1
        ORDER BY sp.date;
    `

    const queryParams = [userId]
    const result = await db.query(query, queryParams);
    return result.rows;
}

const checkIfIsVolunteering = async (projectId, userId) => {
    const query = `
        SELECT EXISTS (
            SELECT 1
            FROM project_volunteers
            WHERE project_id = $1 AND user_id = $2
        ) AS is_volunteering;
    `
    const queryParams = [projectId, userId]
    const result = await db.query(query, queryParams);
    return result.rows[0].is_volunteering;
}


export { getAllProjects, getUpcomingProjects, getProjectDetails, getProjectsByOrganizationId, createProject, updateProject, addVolunteerToProject, removeVolunteerFromProject, getAllProjectsForUser, checkIfIsVolunteering };