const categories = [
  { id: '9ebc9d8c-3d6c-465f-b2dc-eebb96f2b1d1', name: 'Python', slug: 'python' }
];

const documents = [
  { id: '1', title: 'Python TextBook', categoryId: '9ebc9d8c-3d6c-465f-b2dc-eebb96f2b1d1' },
  { id: '2', title: 'Trial', categoryId: '9ebc9d8c-3d6c-465f-b2dc-eebb96f2b1d1' }
];

const activeCategorySlug = 'python';

const filteredDocuments = activeCategorySlug === "all-documents"
    ? documents
    : documents.filter(doc => {
        const cat = categories.find(c => c.slug === activeCategorySlug);
        return cat ? doc.categoryId === cat.id : false;
      });
      
console.log(filteredDocuments.length);
