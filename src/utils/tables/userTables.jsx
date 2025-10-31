import { IconDeselect,IconSelectAll,IconTrash,IconEdit } from '@tabler/icons-react';
import {IconButton,Tooltip, Typography } from '@mui/material';
import PermissionWrapper from '../PermissionWrapper';
import { getCommonCellStyle, getActionButtonStyle } from 'themes/dataGridTheme';


export const getActiveUserColumns = (handleDeActivate,handleEditUser) => [
    {
      field: "user_id",
      headerName: "User Id",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          cursor: "pointer",
          color: "primary.main",
          textDecoration: "underline",
          fontWeight: 500,
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "username",
      headerName: "Username",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
          
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "mobile",
      headerName: "Mobile",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "reporting_to",
      headerName: "Agent ID",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "permissions",
      headerName: "Permission",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {Array.isArray(params.value) ? params.value.join(', ') : params.value}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      disableColumnMenu: true,
      width: 130,
      renderCell: (params) => (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          gap: '4px'
        }}>
          <PermissionWrapper allowedRoles={['SAD','AD','AG','SAG']} allowedPermissions={['WRITE']}>
            <IconButton
              onClick={() => handleDeActivate(params.row)}
              id="activateUsers"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'warning.main',
                '&:hover': { bgcolor: 'warning.dark' }
              }}
            >
              <Tooltip title="DeActivate" placement="top">
                <IconDeselect size={16} />
              </Tooltip>
            </IconButton>
            <IconButton
              onClick={() => handleEditUser(params.row)}
              id="editUsers"
              sx={getActionButtonStyle()}
            >
              <Tooltip title="Edit" placement="top">
                <IconEdit size={16} />
              </Tooltip>
            </IconButton>
          </PermissionWrapper>
        </div>
      ),
    },
  ];

  export const getDisabledUserColumns = (handleActivate,handleDelete) => [
    {
      field: "user_id",
      headerName: "User Id",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          cursor: "pointer",
          color: "primary.main",
          textDecoration: "underline",
          fontWeight: 500,
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "username",
      headerName: "Username",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "mobile",
      headerName: "Mobile",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "reporting_to",
      headerName: "Agent ID",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "permissions",
      headerName: "Permission",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {Array.isArray(params.value) ? params.value.join(', ') : params.value}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      disableColumnMenu: true,
      width: 130,
      renderCell: (params) => (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          gap: '4px'
        }}>
          <PermissionWrapper allowedRoles={['SAD','AD','SAG','AG']} allowedPermissions={['WRITE']}>
            <IconButton
              onClick={() => handleActivate(params.row)}
              id="activateUsers"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'success.main',
                '&:hover': { bgcolor: 'success.dark' }
              }}
            >
              <Tooltip title="Activate" placement="top">
                <IconSelectAll size={16} />
              </Tooltip>
            </IconButton>
            <IconButton
              onClick={() => handleDelete(params.row)}
              id="deleteUsers"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'error.main',
                '&:hover': { bgcolor: 'error.dark' }
              }}
            >
              <Tooltip title="Delete" placement="top">
                <IconTrash size={16} />
              </Tooltip>
            </IconButton>
          </PermissionWrapper>
        </div>
      ),
    },
  ];


  export const getActiveAdminColumns = (handleDeActivate,handleEditUser) => [
    {
      field: "user_id",
      headerName: "User Id",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          cursor: "pointer",
          color: "primary.main",
          textDecoration: "underline",
          fontWeight: 500,
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "username",
      headerName: "Username",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "mobile",
      headerName: "Mobile",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "reporting_to",
      headerName: "Reporting To",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "permissions",
      headerName: "Permission",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {Array.isArray(params.value) ? params.value.join(', ') : params.value}
        </Typography>
      ),
    },
    {
      field: "linked_to",
      headerName: "Linked To",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value || '-'}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      disableColumnMenu: true,
      width: 130,
      renderCell: (params) => (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          gap: '4px'
        }}>
          <PermissionWrapper allowedRoles={['SAD']} allowedPermissions={['WRITE']}>
            <IconButton
              onClick={() => handleDeActivate(params.row)}
              id="activateAdmin"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'warning.main',
                '&:hover': { bgcolor: 'warning.dark' }
              }}
            >
              <Tooltip title="DeActivate" placement="top">
                <IconDeselect size={16} />
              </Tooltip>
            </IconButton>
            <IconButton
              onClick={() => handleEditUser(params.row)}
              id="editAdmin"
              sx={getActionButtonStyle()}
            >
              <Tooltip title="Edit" placement="top">
                <IconEdit size={16} />
              </Tooltip>
            </IconButton>
          </PermissionWrapper>
        </div>
      ),
    },
  ];

  export const getDisabledAdminColumns = (handleActivate,handleDelete) => [
    {
      field: "user_id",
      headerName: "User Id",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          cursor: "pointer",
          color: "primary.main",
          textDecoration: "underline",
          fontWeight: 500,
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "username",
      headerName: "Username",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "mobile",
      headerName: "Mobile",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "reporting_to",
      headerName: "Reporting To",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "permissions",
      headerName: "Permission",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {Array.isArray(params.value) ? params.value.join(', ') : params.value}
        </Typography>
      ),
    },
    {
      field: "linked_to",
      headerName: "Linked To",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value || '-'}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      disableColumnMenu: true,
      width: 130,
      renderCell: (params) => (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          gap: '4px'
        }}>
          <PermissionWrapper allowedRoles={['SAD']} allowedPermissions={['WRITE']}>
            <IconButton
              onClick={() => handleActivate(params.row)}
              id="activateAdmin"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'success.main',
                '&:hover': { bgcolor: 'success.dark' }
              }}
            >
              <Tooltip title="Activate" placement="top">
                <IconSelectAll size={16} />
              </Tooltip>
            </IconButton>
            <IconButton
              onClick={() => handleDelete(params.row)}
              id="deleteAdmin"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'error.main',
                '&:hover': { bgcolor: 'error.dark' }
              }}
            >
              <Tooltip title="Delete" placement="top">
                <IconTrash size={16} />
              </Tooltip>
            </IconButton>
          </PermissionWrapper>
        </div>
      ),
    },
  ];

  export const getActiveAgentColumns = (handleDeActivate,handleEditUser) => [
    {
      field: "user_id",
      headerName: "User Id",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          cursor: "pointer",
          color: "primary.main",
          textDecoration: "underline",
          fontWeight: 500,
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "username",
      headerName: "Username",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "mobile",
      headerName: "Mobile",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "reporting_to",
      headerName: "Reporting To",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "permissions",
      headerName: "Permission",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {Array.isArray(params.value) ? params.value.join(', ') : params.value}
        </Typography>
      ),
    },
    {
      field: "linked_to",
      headerName: "Linked To",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value || '-'}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      disableColumnMenu: true,
      width: 130,
      renderCell: (params) => (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          gap: '4px'
        }}>
          <PermissionWrapper allowedRoles={['SAD','AD']} allowedPermissions={['WRITE']}>
            <IconButton
              onClick={() => handleDeActivate(params.row)}
              id="activateAdmin"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'warning.main',
                '&:hover': { bgcolor: 'warning.dark' }
              }}
            >
              <Tooltip title="DeActivate" placement="top">
                <IconDeselect size={16} />
              </Tooltip>
            </IconButton>
            <IconButton
              onClick={() => handleEditUser(params.row)}
              id="editAdmin"
              sx={getActionButtonStyle()}
            >
              <Tooltip title="Edit" placement="top">
                <IconEdit size={16} />
              </Tooltip>
            </IconButton>
          </PermissionWrapper>
        </div>
      ),
    },
  ];

  export const getDisabledAgentColumns = (handleActivate,handleDelete) => [
    {
      field: "user_id",
      headerName: "User Id",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          cursor: "pointer",
          color: "primary.main",
          textDecoration: "underline",
          fontWeight: 500,
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "username",
      headerName: "Username",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "mobile",
      headerName: "Mobile",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "reporting_to",
      headerName: "Reporting To",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "permissions",
      headerName: "Permission",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {Array.isArray(params.value) ? params.value.join(', ') : params.value}
        </Typography>
      ),
    },
    {
      field: "linked_to",
      headerName: "Linked To",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value || '-'}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      disableColumnMenu: true,
      width: 130,
      renderCell: (params) => (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          gap: '4px'
        }}>
          <PermissionWrapper allowedRoles={['SAD','AD']} allowedPermissions={['WRITE']}>
            <IconButton
              onClick={() => handleActivate(params.row)}
              id="activateAdmin"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'success.main',
                '&:hover': { bgcolor: 'success.dark' }
              }}
            >
              <Tooltip title="Activate" placement="top">
                <IconSelectAll size={16} />
              </Tooltip>
            </IconButton>
            <IconButton
              onClick={() => handleDelete(params.row)}
              id="deleteAdmin"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'error.main',
                '&:hover': { bgcolor: 'error.dark' }
              }}
            >
              <Tooltip title="Delete" placement="top">
                <IconTrash size={16} />
              </Tooltip>
            </IconButton>
          </PermissionWrapper>
        </div>
      ),
    },
  ];

  export const getActiveSubAgentColumns = (handleDeActivate,handleEditUser) => [
    {
      field: "user_id",
      headerName: "User Id",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          cursor: "pointer",
          color: "primary.main",
          textDecoration: "underline",
          fontWeight: 500,
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "username",
      headerName: "Username",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "mobile",
      headerName: "Mobile",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "reporting_to",
      headerName: "Reporting To",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "permissions",
      headerName: "Permission",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {Array.isArray(params.value) ? params.value.join(', ') : params.value}
        </Typography>
      ),
    },
    {
      field: "linked_to",
      headerName: "Linked To",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value || '-'}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      disableColumnMenu: true,
      width: 130,
      renderCell: (params) => (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          gap: '4px'
        }}>
          <PermissionWrapper allowedRoles={['SAD','AD','AG']} allowedPermissions={['WRITE']}>
            <IconButton
              onClick={() => handleDeActivate(params.row)}
              id="activateSubAgent"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'warning.main',
                '&:hover': { bgcolor: 'warning.dark' }
              }}
            >
              <Tooltip title="DeActivate" placement="top">
                <IconDeselect size={16} />
              </Tooltip>
            </IconButton>
            <IconButton
              onClick={() => handleEditUser(params.row)}
              id="editSubAgent"
              sx={getActionButtonStyle()}
            >
              <Tooltip title="Edit" placement="top">
                <IconEdit size={16} />
              </Tooltip>
            </IconButton>
          </PermissionWrapper>
        </div>
      ),
    },
  ];

  export const getDisabledSubAgentColumns = (handleActivate,handleDelete) => [
    {
      field: "user_id",
      headerName: "User Id",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          cursor: "pointer",
          color: "primary.main",
          textDecoration: "underline",
          fontWeight: 500,
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "username",
      headerName: "Username",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "mobile",
      headerName: "Mobile",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "reporting_to",
      headerName: "Reporting To",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "permissions",
      headerName: "Permission",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {Array.isArray(params.value) ? params.value.join(', ') : params.value}
        </Typography>
      ),
    },
    {
      field: "linked_to",
      headerName: "Linked To",
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      renderCell: (params) => (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value || '-'}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      sortable: false,
      disableColumnMenu: true,
      width: 130,
      renderCell: (params) => (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          gap: '4px'
        }}>
          <PermissionWrapper allowedRoles={['SAD','AD','AG']} allowedPermissions={['WRITE']}>
            <IconButton
              onClick={() => handleActivate(params.row)}
              id="activateSubAgent"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'success.main',
                '&:hover': { bgcolor: 'success.dark' }
              }}
            >
              <Tooltip title="Activate" placement="top">
                <IconSelectAll size={16} />
              </Tooltip>
            </IconButton>
            <IconButton
              onClick={() => handleDelete(params.row)}
              id="deleteSubAgent"
              sx={{
                ...getActionButtonStyle(),
                bgcolor: 'error.main',
                '&:hover': { bgcolor: 'error.dark' }
              }}
            >
              <Tooltip title="Delete" placement="top">
                <IconTrash size={16} />
              </Tooltip>
            </IconButton>
          </PermissionWrapper>
        </div>
      ),
    },
  ];