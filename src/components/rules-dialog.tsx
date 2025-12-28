'use client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';

interface RulesDialogProps {
    children: React.ReactNode;
}

export default function RulesDialog({ children }: RulesDialogProps) {
  const rulesImage = PlaceHolderImages.find(img => img.id === 'rules-illustration');

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-3xl font-headline">How to Play Super Tic-Tac-Toe</DialogTitle>
          <DialogDescription>
            It's tic-tac-toe, but with a twist! Read on to become a master.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] pr-6">
            <div className="space-y-6 text-foreground">
                <section>
                    <h3 className="font-bold text-xl mb-2 text-primary">The Basics</h3>
                    <p>The game is played on a large 3x3 grid, where each cell contains a smaller 3x3 tic-tac-toe board. This is called a "macro board" and the smaller boards are "micro boards".</p>
                </section>

                {rulesImage && (
                    <div className="my-4 rounded-lg overflow-hidden border-2 border-primary/20 shadow-lg">
                        <Image 
                            src={rulesImage.imageUrl} 
                            alt={rulesImage.description}
                            data-ai-hint={rulesImage.imageHint}
                            width={800}
                            height={600}
                            className="w-full h-auto"
                        />
                    </div>
                )}
                
                <section>
                    <h3 className="font-bold text-xl mb-2 text-accent">The Super Rule</h3>
                    <p>This is the most important part! The cell you pick in a micro board determines which micro board your opponent plays in next.</p>
                    <ul className="list-disc list-inside mt-2 space-y-1 bg-muted p-4 rounded-md">
                        <li>For example, if you play in the <strong>top-right</strong> cell of a micro board...</li>
                        <li>...your opponent <strong>must</strong> play their next move in the <strong>top-right</strong> micro board.</li>
                    </ul>
                </section>
                
                <section>
                    <h3 className="font-bold text-xl mb-2 text-primary">What if a board is already won or full?</h3>
                    <p>If your opponent is sent to a micro board that has already been won or is full, they can then play in <strong>any other open micro board</strong> on the macro board. This is a great strategic opportunity!</p>
                </section>
                
                <section>
                    <h3 className="font-bold text-xl mb-2 text-accent">How to Win</h3>
                    <p>To win the game, you must win three micro boards in a row, column, or diagonal on the macro board - just like in regular tic-tac-toe!</p>
                    <p className="mt-2">Winning a micro board claims that square for you on the macro board. Look for the large 'X' or 'O' that appears when a micro board is won.</p>
                </section>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
