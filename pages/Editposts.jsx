import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getPost } from '../appwrite/config.js';
import POSTS from '../src/components/POSTS.jsx';
import { ArticleReaderSkeleton } from '../src/components/ui/Skeleton.jsx';

const Editposts = () => {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { slug } = useParams();

  useEffect(() => {
    if (!slug) {
      navigate('/');
      return;
    }

    let active = true;
    setLoading(true);

    getPost(slug)
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setPost(res.data);
        } else {
          navigate('/');
        }
      })
      .catch(() => {
        if (active) navigate('/');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0C]">
        <ArticleReaderSkeleton />
      </div>
    );
  }

  if (!post) return null;

  return <POSTS posts={post} />;
};

export default Editposts;
