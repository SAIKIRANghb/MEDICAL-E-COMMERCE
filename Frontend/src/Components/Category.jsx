import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';
 
export default function Category( {image, content, onClick}) {
  return (
    <Card sx={{ maxWidth: 345, borderRadius: '10px' }}>
      <CardActionArea onClick={onClick}>
        <CardMedia
          component="img"
          height="140"
          image={image}
          alt="green iguana"
        />
        <CardContent>
          <Typography gutterBottom variant="h6" component="div">
            {content}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
