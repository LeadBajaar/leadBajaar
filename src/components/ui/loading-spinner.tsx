export function LoadingSpinner() {
  return (
    <div className="flex items-center space-x-2">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-border "></div>
      <span>Loading...</span>
    </div>
  )
} 
