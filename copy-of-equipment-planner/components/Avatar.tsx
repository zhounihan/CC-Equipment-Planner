import React from 'react';

interface AvatarProps {
  user: {
    name: string;
    avatar: string;
  };
}

const Avatar: React.FC<AvatarProps> = ({ user }) => {
  if (!user) return null;

  return (
    <div 
      className="h-10 w-10 rounded-full flex items-center justify-center bg-gray-200 overflow-hidden"
      title={user.name}
    >
      <img 
        src={user.avatar} 
        alt={user.name} 
        className="h-full w-full object-cover"
        referrerPolicy="no-referrer" // For picsum.photos or other external images
      />
    </div>
  );
};

export default Avatar;
