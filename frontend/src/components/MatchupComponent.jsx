import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button'
import './matchup-component.css'

function MatchupComponent() {

  const matchups = [
    { id: 1, name: 'Bangi', desc: 'Foler raja bangi', imgurl: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/Korean_melon-Chamoe-01.jpg?utm_source=bn.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled' },
    { id: 2, name: 'Pizza', desc: 'Just a normal pizza. (Without pineapples tho).', imgurl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Pizza-3007395.jpg/1920px-Pizza-3007395.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail'}
  ];

  return (
    <div className="container">
      {
        matchups.map((item) => {
          return(
            <Card key={item.id} className="max-w-sm">
              <CardHeader>
                <CardTitle>
                  {item.name}
                </CardTitle>
                <CardDescription>
                  {item.desc}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <img src={item.imgurl} />
              </CardContent>
              <Button className='button'>
                Select
              </Button>
            </Card>
          )
        })
      }
    </div>
  )
}

export default MatchupComponent;

