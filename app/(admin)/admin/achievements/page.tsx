"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Badge } from "@/app/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/app/components/ui/dialog";
import { FiEdit, FiSave, FiX, FiUpload } from "react-icons/fi";
import clientFetcher from "@/lib/clientFetcher";
import Swal from "sweetalert2";
import DropzoneUploader from "@/app/(admin)/components/DropzoneUploader";

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  imageUrl?: string;
  color: string;
  criteria: Record<string, any>;
  isActive: boolean;
}

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAchievement, setEditingAchievement] = useState<Achievement | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const fetchAchievements = async () => {
    try {
      const response = await clientFetcher<{ achievements: Achievement[] }>(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/admin/achievements`
      );
      
      // Ensure criteria is properly parsed for each achievement
      const parsedAchievements = (response.achievements || []).map(achievement => ({
        ...achievement,
        criteria: typeof achievement.criteria === 'string' 
          ? JSON.parse(achievement.criteria) 
          : achievement.criteria || {}
      }));
      
      setAchievements(parsedAchievements);
    } catch (error) {
      console.error("Failed to fetch achievements:", error);
      Swal.fire({
        icon: "error",
        title: "Failed to load achievements",
        text: "Please try again later."
      });
    } finally {
      setLoading(false);
    }
  };

  const updateAchievement = async (achievement: Achievement) => {
    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/admin/achievements/${achievement.id}`,
        "PUT",
        achievement
      );
      
      setAchievements(prev => 
        prev.map(a => a.id === achievement.id ? achievement : a)
      );
      
      Swal.fire({
        icon: "success",
        title: "Achievement updated successfully!",
        timer: 1500,
        showConfirmButton: false
      });
    } catch (error) {
      console.error("Failed to update achievement:", error);
      Swal.fire({
        icon: "error",
        title: "Failed to update achievement",
        text: "Please try again later."
      });
    }
  };

  const handleEdit = (achievement: Achievement) => {
    // Ensure criteria is properly parsed as an object
    const parsedAchievement = {
      ...achievement,
      criteria: typeof achievement.criteria === 'string' 
        ? JSON.parse(achievement.criteria) 
        : achievement.criteria || {}
    };
    setEditingAchievement(parsedAchievement);
    setImagePreview(achievement.imageUrl || null);
    setUploadedImage(null);
    setIsDialogOpen(true);
  };

  const handleImageUpload = (file: File) => {
    setUploadedImage(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };


  const handleSave = async () => {
    if (editingAchievement) {
      try {
        // Create FormData for multipart/form-data request
        const formData = new FormData();
        
        // Add achievement data as separate fields
        formData.append('name', editingAchievement.name);
        formData.append('description', editingAchievement.description);
        formData.append('icon', editingAchievement.icon);
        formData.append('color', editingAchievement.color);
        formData.append('criteria', JSON.stringify(editingAchievement.criteria));
        formData.append('isActive', String(editingAchievement.isActive));
        
        // Add image if uploaded
        if (uploadedImage) {
          formData.append('image', uploadedImage);
        }

        // Send request with FormData (clientFetcher handles this correctly)
        await clientFetcher(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/admin/achievements/${editingAchievement.id}`,
          "PUT",
          formData
        );
        
        // Refresh achievements list
        await fetchAchievements();
        
        setIsDialogOpen(false);
        setEditingAchievement(null);
        setUploadedImage(null);
        setImagePreview(null);
        
        Swal.fire({
          icon: "success",
          title: "Achievement updated successfully!",
          timer: 1500,
          showConfirmButton: false
        });
      } catch (error) {
        console.error("Error saving achievement:", error);
        Swal.fire({
          icon: "error",
          title: "Failed to save achievement",
          text: "Please try again later."
        });
      }
    }
  };

  const handleCriteriaChange = (key: string, value: string) => {
    if (editingAchievement) {
      // Ensure criteria is always an object
      const currentCriteria = typeof editingAchievement.criteria === 'string' 
        ? JSON.parse(editingAchievement.criteria) 
        : editingAchievement.criteria || {};
      
      setEditingAchievement({
        ...editingAchievement,
        criteria: {
          ...currentCriteria,
          [key]: parseInt(value) || 0
        }
      });
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
          <div className="px-4 lg:px-6">
            <h1 className="font-bold text-xl mb-6">Achievements Management</h1>
          </div>
          
          <div className="px-4 lg:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {achievements.map((achievement) => (
              <Card key={achievement.id} className="relative">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 mx-auto rounded-full overflow-hidden mb-2 border-2 border-gray-200">
                    {achievement.imageUrl ? (
                      <img
                        src={achievement.imageUrl}
                        alt={achievement.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div 
                        className="w-full h-full flex items-center justify-center text-3xl"
                        style={{ 
                          backgroundColor: achievement.color + "20", 
                          color: achievement.color,
                          fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "EmojiOne Color", "Android Emoji", sans-serif'
                        }}
                      >
                        {achievement.icon}
                      </div>
                    )}
                  </div>
                  <CardTitle className="text-lg">{achievement.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">{achievement.description}</p>
                  
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Criteria:</h4>
                    {achievement.name === "TOP CONTRIBUTOR" && (
                      <div className="text-xs text-gray-600 space-y-1">
                        <div>• Posts: {achievement.criteria.postsCount || 0}</div>
                        <div>• Replies: {achievement.criteria.repliesCount || 0}</div>
                        <div>• Likes: {achievement.criteria.likesReceived || 0}</div>
                      </div>
                    )}
                    {achievement.name === "ACTIVE FAN" && (
                      <div className="text-xs text-gray-600 space-y-1">
                        <div>• Active Days: {achievement.criteria.activeDays || 0}</div>
                        <div>• Login Count: {achievement.criteria.loginCount || 0}</div>
                      </div>
                    )}
                    {achievement.name === "FANS INFLUENCER" && (
                      <div className="text-xs text-gray-600 space-y-1">
                        <div>• Followers: {achievement.criteria.followersCount || 0}</div>
                      </div>
                    )}
                    {achievement.name === "VIRAL FAN" && (
                      <div className="text-xs text-gray-600 space-y-1">
                        <div>• Min Shares: {achievement.criteria.minShares ?? 0}</div>
                        <div>• Min Likes: {achievement.criteria.minLikes ?? 0}</div>
                      </div>
                    )}
                  </div>
                  
                  <Button
                    onClick={() => handleEdit(achievement)}
                    className="w-full mt-4"
                    size="sm"
                  >
                    <FiEdit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Achievement</DialogTitle>
          </DialogHeader>
          
          {editingAchievement && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={editingAchievement.name}
                  onChange={(e) => setEditingAchievement({
                    ...editingAchievement,
                    name: e.target.value
                  })}
                />
              </div>
              
              <div>
                <Label>Achievement Image</Label>
                <div className="mt-2">
                  <DropzoneUploader
                    onFileSelect={handleImageUpload}
                    label="Upload Achievement Image"
                    accept={{
                      "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp"]
                    }}
                  />
                  {imagePreview && (
                    <div className="mt-3">
                      <Label className="text-sm text-gray-600">Preview:</Label>
                      <div className="mt-1 w-16 h-16 rounded-full overflow-hidden border-2 border-gray-200">
                        <img
                          src={imagePreview}
                          alt="Achievement preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={editingAchievement.description}
                  onChange={(e) => setEditingAchievement({
                    ...editingAchievement,
                    description: e.target.value
                  })}
                />
              </div>
              
              <div>
                <Label htmlFor="color">Color (Hex)</Label>
                <Input
                  id="color"
                  value={editingAchievement.color}
                  onChange={(e) => setEditingAchievement({
                    ...editingAchievement,
                    color: e.target.value
                  })}
                />
              </div>
              
              <div>
                <Label>Criteria</Label>
                <div className="space-y-2 mt-2">
                  {editingAchievement.name === "TOP CONTRIBUTOR" && (
                    <>
                      <div className="flex items-center gap-2">
                        <Label className="w-32">Posts Count:</Label>
                        <Input
                          type="number"
                          value={editingAchievement.criteria.postsCount || 0}
                          onChange={(e) => handleCriteriaChange('postsCount', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="w-32">Replies Count:</Label>
                        <Input
                          type="number"
                          value={editingAchievement.criteria.repliesCount || 0}
                          onChange={(e) => handleCriteriaChange('repliesCount', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="w-32">Likes Received:</Label>
                        <Input
                          type="number"
                          value={editingAchievement.criteria.likesReceived || 0}
                          onChange={(e) => handleCriteriaChange('likesReceived', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </>
                  )}
                  
                  {editingAchievement.name === "ACTIVE FAN" && (
                    <>
                      <div className="flex items-center gap-2">
                        <Label className="w-32">Active Days:</Label>
                        <Input
                          type="number"
                          value={editingAchievement.criteria.activeDays || 0}
                          onChange={(e) => handleCriteriaChange('activeDays', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="w-32">Login Count:</Label>
                        <Input
                          type="number"
                          value={editingAchievement.criteria.loginCount || 0}
                          onChange={(e) => handleCriteriaChange('loginCount', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </>
                  )}
                  
                  {editingAchievement.name === "FANS INFLUENCER" && (
                    <div className="flex items-center gap-2">
                      <Label className="w-32">Followers Count:</Label>
                      <Input
                        type="number"
                        value={editingAchievement.criteria.followersCount || 0}
                        onChange={(e) => handleCriteriaChange('followersCount', e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  )}
                  
                  {editingAchievement.name === "VIRAL FAN" && (
                    <>
                      <div className="flex items-center gap-2">
                        <Label className="w-32">Min Shares:</Label>
                        <Input
                          type="number"
                          value={editingAchievement.criteria.minShares ?? 0}
                          onChange={(e) => handleCriteriaChange('minShares', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="w-32">Min Likes:</Label>
                        <Input
                          type="number"
                          value={editingAchievement.criteria.minLikes ?? 0}
                          onChange={(e) => handleCriteriaChange('minLikes', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  <FiX className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  <FiSave className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
