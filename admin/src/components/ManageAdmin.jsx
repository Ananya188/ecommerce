import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { backendUrl } from '../App';
import { toast, ToastContainer } from 'react-toastify';


const ManageAdmin = () => {
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState({ role: "", verified: "" });
  const [editUser, setEditUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);

  const api = axios.create({
    baseURL: backendUrl,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`
    },
  })

  // Fetch Users
  const fetchUsers = async () => {
    try {
      const query = []
      if (filter.role) query.push(`role=${filter.role}`)
      if (filter.verified) query.push(`verified=${filter.verified}`)
      const res = await api.get(`/api/admin/list?${query.join("&")}`)
      setUsers(res.data.users)
    } catch (error) {
      toast.error("Failed to fetch users")
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [filter]);

  // Update User
  const handleUpdate = async () => {
    try {
      await api.put(`/api/admin/${editUser._id}`, editUser)
      toast.success("User updated successfully")
      setEditUser(null);
      fetchUsers();
    } catch (error) {
      toast.error("Failed to update user")
    }
  }

  // Delete User
  const handleDelete = async () => {
    try {
      await api.delete(`/api/admin/${deleteUser._id}`)
      toast.success("User deleted successfully!");
      setDeleteUser(null);
      fetchUsers();
    } catch (error) {
      toast.error("Failed to delete user")
    }
  }
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <ToastContainer position='top-right' autoClose={2000} />
      <header className="bg-white shadow p-4 mb-6 rounded-lg">
        <h1 className='text-2xl font-bold text-gray-700'>
          Super Admin - Manage Users
        </h1>
      </header>

      {/* Filter */}
      <div className='flex gap-4 mb-5'>
        <select value={filter.role}
          onChange={(e) => setFilter({ ...filter, role: e.target.value })}
          className="border rounded p-2">
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
          <option value="superadmin">SuperAdmin</option>
        </select>


        <select value={filter.verified}
          onChange={(e) => setFilter({ ...filter, verified: e.target.value })}
          className='border rounded p-2'>
          <option value="">All Status</option>
          <option value="true">Verified</option>
          <option value="false">Unverified</option>
        </select>
      </div>

      {/* User Table */}
      <div className='overflow-x-auto'>
        <table className="min-w-full bg-white border border-gray-300 rounded-lg shadow">
          <thead className='bg-gray-100'>
            <tr>
              <th className='p-2 text-left'>Name</th>
              <th className='p-2 text-left'>Email</th>
              <th className='p-2 text-left'>Role</th>
              <th className='p-2 text-left'>Verified</th>
              <th className='p-2 text-left'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u)=>(
              <tr key={u._id} className='border-t'>
                <td className='p-2'>{u.name}</td>
                <td className='p-2'>{u.email}</td>
                <td className='p-2 capitalize'>{u.role}</td>
                <td className='p-2'>{u.isVerified ? "✅" : "❌"}</td>
                <td className='p-2'>
                  <button onClick={()=>setEditUser(u)} className='text-blue-600 mr-3'>
                    Edit
                  </button>
                  <button onClick={()=>setDeleteUser(u)} className='text-red-600'>
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {users.length === 0 && (
              <tr>
                <td colSpan="5" className='p-4 text-center text-gray-500 italic'>No users found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* Edit Modal */}
      {editUser && (
        <div className='fixed inset-0 bg-black opacity-90 flex items-center justify-center'>
          <div className='bg-white p-6 rounded-lg w-96 shadow-lg'>
            <h3 className='text-lg font-semibold mb-3'>Edit User</h3>
            <input type="text" value={editUser.name} 
            onChange={(e)=>setEditUser({...editUser,name:e.target.value})}
            className='border p-2 w-full mb-2 rounded' />

            <input type="text" value={editUser.email} 
            onChange={(e)=>({...editUser,email: e.target.value})}
            className="border p-2 w-full mb-2 rounded"/>

            <select value={editUser.role} onChange={(e)=>({...editUser,role:e.target.value})}
              className="border p-2 w-full mb-2 rounded">
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="superadmin">Super Admin</option>
              </select>

              <label className='flex items-center gap-2 mb-4'>
                <input type="checkbox" checked={editUser.isVerified}
                onChange={(e)=> setEditUser({...editUser, isVerified:e.target.value})}/>
                Verified
              </label>

              <div className='flex justify-end gap-3'>
                <button onClick={()=>setEditUser(null)} className='px-4 py-2 bg-gray-300 rounded'>
                  Cancel
                </button>
                <button onClick={handleUpdate} className='px-4 py-2 bg-blue-600 text-white rounded'>
                  Save
                </button>
              </div>
          </div>
        </div>
      )}
      {/* Delete Model */}
      {deleteUser && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-80">
            <h3 className="text-lg font-semibold mb-3 text-red-600">
              Confirm Delete
            </h3>
            <p>
              Are you sure you want to delete{" "}
              <b>{deleteUser.name || deleteUser.email}</b>?
            </p>

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setDeleteUser(null)}
                className="px-4 py-2 bg-gray-300 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

  )
}

export default ManageAdmin