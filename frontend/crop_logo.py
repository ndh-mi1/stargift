from PIL import Image
import os

img_path = r'C:\Users\hoannguyen\.gemini\antigravity\brain\2021bd15-9640-44cc-8fd2-7fed09649272\.user_uploaded\media__1785603842159.png'
img = Image.open(img_path)

# Top Left: Primary Horizontal
# x: 0 to 680, y: 0 to 280
box_primary = (0, 0, 680, 280)
primary = img.crop(box_primary)
# Crop to bounding box of alpha
primary = primary.crop(primary.getbbox())
primary.save('public/logo-primary.png')

# Top Right: Icon only
# x: 680 to 1024, y: 0 to 280
box_icon = (680, 0, 1024, 280)
icon = img.crop(box_icon)
icon = icon.crop(icon.getbbox())
icon.save('public/logo-icon.png')

# Bottom Center: Monochrome White
# x: 341 to 682, y: 280 to 558
box_white = (341, 280, 682, 558)
white = img.crop(box_white)
white = white.crop(white.getbbox())
white.save('public/logo-white.png')

# Bottom Right: Gold
# x: 682 to 1024, y: 280 to 558
box_gold = (682, 280, 1024, 558)
gold = img.crop(box_gold)
gold = gold.crop(gold.getbbox())
gold.save('public/logo-gold.png')

print('Logos cropped and saved to public/ directory.')
