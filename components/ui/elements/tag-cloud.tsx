import { Badge } from './badge';

interface TagCloudProps {
  tags: string[];
}

export function TagCloud({ tags }: TagCloudProps) {
  return (
    <div className="flex max-w-[70ch] flex-wrap gap-2">
      {tags.map((tag, index) => (
        <Badge
          className="text-muted-foreground dark:text-muted-foreground"
          key={index}
        >
          {tag.toLowerCase()}
        </Badge>
      ))}
    </div>
  );
}
