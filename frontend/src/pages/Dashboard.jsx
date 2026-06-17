import React, { useState, useEffect } from 'react';
import { Users, GraduationCap, PlusCircle, BookOpen, User, Tag, AlertCircle, RefreshCw } from 'lucide-react';

export default function Dashboard({ user }) {
  // Members State
  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [membersError, setMembersError] = useState('');

  // Groups State
  const [groups, setGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [groupsError, setGroupsError] = useState('');

  // Form State for creating a group
  const [courseName, setCourseName] = useState('');
  const [topic, setTopic] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all dashboard data
  const fetchData = async () => {
    fetchMembers();
    fetchGroups();
  };

  const fetchMembers = async () => {
    setMembersLoading(true);
    setMembersError('');
    try {
      const res = await fetch('/api/assignment-members');
      if (!res.ok) throw new Error('Failed to fetch assignment members');
      const data = await res.json();
      setMembers(data);
    } catch (err) {
      console.error(err);
      setMembersError(err.message || 'Error loading group members');
    } finally {
      setMembersLoading(false);
    }
  };

  const fetchGroups = async () => {
    setGroupsLoading(true);
    setGroupsError('');
    try {
      const res = await fetch('/api/groups');
      if (!res.ok) throw new Error('Failed to fetch study groups');
      const data = await res.json();
      setGroups(data);
    } catch (err) {
      console.error(err);
      setGroupsError(err.message || 'Error loading study groups');
    } finally {
      setGroupsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setIsSubmitting(true);

    if (!courseName.trim() || !topic.trim()) {
      setFormError('Both course name and topic are required');
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_name: courseName,
          topic: topic,
          creator_name: user?.name || 'Anonymous User'
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to create study group');
      }

      const newGroup = await res.json();
      setGroups(prev => [newGroup, ...prev]);
      setCourseName('');
      setTopic('');
      setFormSuccess('Study group created successfully!');
      setTimeout(() => setFormSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setFormError(err.message || 'Error creating study group');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 border border-indigo-900/50 p-8 md:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">
            Find and Join Study Groups Easily!
          </h1>
          <p className="mt-4 text-base md:text-lg text-indigo-200">
            Collaborate with peers, share resources, and crack your courses together. Create or browse active groups below.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Create Group & Assignment Members */}
        <div className="lg:col-span-1 space-y-8">
          {/* Create Group Form */}
          <div className="bg-[#0e1726]/60 backdrop-blur-md p-6 rounded-2xl border border-gray-800 shadow-xl">
            <div className="flex items-center space-x-2.5 mb-5">
              <PlusCircle className="h-5 w-5 text-blue-500" />
              <h2 className="text-lg font-bold text-white">Create Study Group</h2>
            </div>

            {formError && (
              <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 p-2.5 rounded-lg text-xs flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-2.5 rounded-lg text-xs">
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                  Course Name
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <BookOpen className="h-4 w-4 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    className="block w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. Komputasi Awan"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                  Topic / Subtopic
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Tag className="h-4 w-4 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="block w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. AWS Deployment"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors duration-200"
                >
                  {isSubmitting ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </form>
          </div>

          {/* Group Identity (Assignment Members) */}
          <div className="bg-[#0e1726]/60 backdrop-blur-md p-6 rounded-2xl border border-gray-800 shadow-xl">
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center space-x-2.5">
                <Users className="h-5 w-5 text-indigo-400" />
                <h2 className="text-lg font-bold text-white">Kelompok Tugas</h2>
              </div>
              <button 
                onClick={fetchMembers}
                className="text-gray-500 hover:text-white transition-colors"
                title="Refresh members"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>

            {membersLoading ? (
              <div className="text-center py-4 text-gray-500 text-sm">Loading members...</div>
            ) : membersError ? (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-2.5 rounded-lg text-xs flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{membersError}</span>
              </div>
            ) : (
              <div className="space-y-3">
                {members.map((member) => (
                  <div key={member.id} className="p-3 bg-slate-900/60 border border-gray-850 hover:border-gray-800 rounded-xl transition-all duration-200">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-white">{member.name}</h4>
                        <p className="text-xs text-gray-400 mt-0.5">{member.role}</p>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-blue-950/60 border border-blue-900/40 text-blue-400 rounded-full font-bold">
                        {member.nim}
                      </span>
                    </div>
                  </div>
                ))}
                {members.length === 0 && (
                  <p className="text-xs text-center text-gray-500 py-2">No student records found in database.</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Study Groups */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <GraduationCap className="h-6 w-6 text-blue-500" />
              <h2 className="text-xl font-bold text-white">Active Study Groups</h2>
            </div>
            <button 
              onClick={fetchGroups}
              className="flex items-center space-x-1 text-xs text-gray-400 hover:text-white bg-slate-900 border border-gray-800 rounded-lg px-2.5 py-1.5 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
          </div>

          {groupsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(n => (
                <div key={n} className="h-36 bg-slate-900/30 border border-gray-900 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : groupsError ? (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <span>{groupsError}</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groups.map((group) => (
                <div 
                  key={group.id} 
                  className="group relative overflow-hidden bg-[#0e1726]/40 hover:bg-[#0e1726]/70 border border-gray-850 hover:border-blue-900/30 rounded-2xl p-5 shadow-md hover:shadow-lg hover:shadow-blue-950/10 transition-all duration-300"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-bl-full pointer-events-none"></div>
                  
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-950/50 border border-blue-900/30 px-2.5 py-1 rounded-md">
                    {group.course_name}
                  </span>
                  
                  <h3 className="text-lg font-bold text-white mt-3 group-hover:text-blue-400 transition-colors duration-200">
                    {group.topic}
                  </h3>
                  
                  <div className="mt-5 pt-3 border-t border-gray-800/60 flex items-center justify-between text-xs text-gray-400">
                    <span className="flex items-center space-x-1.5">
                      <User className="h-3.5 w-3.5 text-gray-500" />
                      <span>Created by: <span className="font-semibold text-gray-300">{group.creator_name}</span></span>
                    </span>
                    <span className="text-[10px] text-gray-500">
                      ID: {group.id}
                    </span>
                  </div>
                </div>
              ))}

              {groups.length === 0 && (
                <div className="col-span-full bg-slate-900/20 border border-dashed border-gray-800 rounded-2xl p-10 text-center text-gray-500">
                  <BookOpen className="h-10 w-10 text-gray-600 mx-auto mb-3" />
                  <h4 className="text-sm font-bold text-gray-400">No Active Groups Found</h4>
                  <p className="text-xs text-gray-500 mt-1">Be the first to create a study group for your course!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
