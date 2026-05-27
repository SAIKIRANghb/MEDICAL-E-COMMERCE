import React from 'react'
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import './card_med.css'

const formatStatus = (status) => {
  if (!status) {
    return 'Active';
  }
  return status.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
};

const Card_med = ({ image, price, content, category, status, onAddToCart, onViewDetails}) => {
  const isAvailable = status === 'ACTIVE' || !status;

  return (
    <>
        <Card sx={{ width: 260, borderRadius: '8px', height: '100%', display: 'flex', flexDirection: 'column'}}>
      <CardMedia
        sx={{ height: 150, backgroundSize: 'contain' }}
        image={image}
      />
      <CardContent className="product-card-content">
        <Typography gutterBottom variant="h6" component="div" className="product-card-title">
          {content}
        </Typography>
        {category && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {category}
          </Typography>
        )}
        <div className="product-card-meta">
          <Typography variant="body1" className="product-card-price">
            {price}
          </Typography>
          <span className={`status-pill status-${(status || 'ACTIVE').toLowerCase().replaceAll('_', '-')}`}>
            {formatStatus(status)}
          </span>
        </div>
        {onAddToCart && (
          <button className="cart-btn" type="button" onClick={onAddToCart} disabled={!isAvailable}>
            {isAvailable ? 'Add to Cart' : 'Unavailable'}
          </button>
        )}
        {onViewDetails && (
          <button className="cart-btn" type="button" onClick={onViewDetails}>
            Details
          </button>
        )}
      </CardContent>
      {/* <CardActions>
        <Button size="small">Share</Button>
        <Button size="small">Learn More</Button>
      </CardActions> */}
    </Card>
    </>
  )
}

export default Card_med
