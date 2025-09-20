import { useState, useRef, useEffect } from 'react';
import type { Tag } from '../types';

interface TagSelectorProps {
  tags: Tag[];
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  onAddTag: (name: string) => Tag;
}

const TagSelector: React.FC<TagSelectorProps> = ({ tags, selectedTags, onTagsChange, onAddTag }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredTags = tags.filter(tag =>
    tag.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleTagToggle = (tagName: string) => {
    if (selectedTags.includes(tagName)) {
      onTagsChange(selectedTags.filter(t => t !== tagName));
    } else {
      onTagsChange([...selectedTags, tagName]);
    }
  };

  const handleAddNewTag = () => {
    const trimmedSearch = searchTerm.trim().toLowerCase();
    if (trimmedSearch && !tags.some(tag => tag.name.toLowerCase() === trimmedSearch)) {
      const newTag = onAddTag(trimmedSearch);
      onTagsChange([...selectedTags, newTag.name]);
      setSearchTerm('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      e.preventDefault();
      const exactMatch = filteredTags.find(tag => 
        tag.name.toLowerCase() === searchTerm.toLowerCase()
      );
      
      if (exactMatch) {
        handleTagToggle(exactMatch.name);
        setSearchTerm('');
      } else {
        handleAddNewTag();
      }
    }
  };

  const selectedTagObjects = tags.filter(tag => selectedTags.includes(tag.name));

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Selected Tags Display */}
      {selectedTagObjects.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selectedTagObjects.map(tag => (
            <span
              key={tag.id}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
            >
              {tag.name}
              <button
                type="button"
                onClick={() => handleTagToggle(tag.name)}
                className="ml-1 text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            // Check if focus is moving to an element within our dropdown
            setTimeout(() => {
              if (dropdownRef.current && !dropdownRef.current.contains(document.activeElement)) {
                setIsOpen(false);
              }
            }, 0);
          }}
          onKeyDown={handleKeyDown}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-hand"
          placeholder="Search or add categories..."
        />
        
        {/* Dropdown */}
        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
            {filteredTags.length > 0 ? (
              <>
                {filteredTags.map(tag => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => {
                      handleTagToggle(tag.name);
                      setSearchTerm('');
                      inputRef.current?.focus();
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-gray-100 cursor-pointer ${
                      selectedTags.includes(tag.name) 
                        ? 'bg-blue-50 text-blue-700' 
                        : 'text-gray-900'
                    }`}
                  >
                    <span className="flex items-center justify-between">
                      {tag.name}
                      {selectedTags.includes(tag.name) && (
                        <span className="text-blue-600">✓</span>
                      )}
                    </span>
                  </button>
                ))}
              </>
            ) : searchTerm ? (
              <button
                type="button"
                onClick={handleAddNewTag}
                className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <span className="text-green-600">+ Create "{searchTerm}"</span>
              </button>
            ) : (
              <div className="px-3 py-2 text-gray-500 text-sm">
                Start typing to search or create categories...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TagSelector;
