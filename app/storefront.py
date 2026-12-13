"""Customer catalog additions and finished garment pricing."""
import json
import re
from fastapi import HTTPException
from .db import transaction, now

COLORS = {'White': '#ffffff', 'Black': '#252525', 'Navy': '#182b49', 'Royal': '#2453a0', 'Red': '#bd2437', 'Sport Grey': '#a8a8a8'}
SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL']
EMBROIDERY_KINDS = {
    'embroidered_polo': 'Embroidered polo',
    'embroidered_hat': 'Embroidered hat',
    'embroidered_hoodie': 'Embroidered hoodie',
}
CHEST_PLACEMENTS = [
    {'id': 'left_chest', 'label': 'Left chest — up to 4.5 x 4.5 in', 'width': '4.5', 'height': '4.5'},
    {'id': 'right_chest', 'label': 'Right chest — up to 4.5 x 4.5 in', 'width': '4.5', 'height': '4.5'},
]
HAT_PLACEMENTS = [{'id': 'front', 'label': 'Front — up to 4 x 2.25 in', 'width': '4', 'height': '2.25'}]
PRINTS = {'front': 'Full front', 'back': 'Full back', 'left_chest': 'Left chest'}
PRINT_PRICES = {'front': 30, 'back': 30, 'left_chest': 25}
EMBROIDERY_TEXT_LINE_PRICE = 7
ACM_MATERIAL_OPTIONS = [
    {'id':'3mm','label':'3 mm ACM (standard)','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','default':True},
    {'id':'6mm','label':'6 mm ACM (+$6/sq ft)','sell_per_sqft_adjustment':'6','cost_per_sqft_adjustment':'3.5','default':False},
]
ACM_LAMINATION_OPTIONS = [
    {'id':'none','label':'No laminate','sell_per_sqft':'0','cost_per_sqft':'0','default':True},
    {'id':'gloss','label':'Gloss laminate','sell_per_sqft':'2','cost_per_sqft':'1','default':False},
    {'id':'premium_matte','label':'Matte laminate','sell_per_sqft':'2','cost_per_sqft':'1','default':False},
]
ACRYLIC_MATERIAL_OPTIONS = [
    {'id':'clear','label':'Clear acrylic','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','default':True},
    {'id':'white','label':'White acrylic','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','default':False},
    {'id':'frosted','label':'Frosted acrylic','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','default':False},
]
ACRYLIC_THICKNESS_OPTIONS = [
    {'id':'eighth','label':'1/8 inch acrylic','default':True},
    {'id':'quarter','label':'1/4 inch acrylic','default':False},
]
ACRYLIC_MOUNTING_OPTIONS = [
    {'id':'standoffs','label':'Standoff hardware (+$25)','default':False},
    {'id':'none','label':'No mounting hardware','default':True},
    {'id':'installation','label':'Installation quote','default':False},
]


def upgrade_catalog(database):
    from .pricing import validate_config, cart_minimum_only_product, normalize_product_minimum
    with transaction(database, True) as conn:
        conn.execute("UPDATE products SET category='Construction & Site Signs' WHERE category='Construction signs'")
        signs_workflow = conn.execute("SELECT id FROM workflows WHERE name='Signs and storefronts' LIMIT 1").fetchone()
        for row in conn.execute('SELECT * FROM products').fetchall():
            cfg = json.loads(row['config'])
            cats = [
                'Construction & Site Signs' if category == 'Construction signs' else category
                for category in cfg.get('storefront_categories', [])
                if category != 'Trailers / Food Trucks'
            ]
            name = row['name']
            if cfg.get('sticker_pack') and not cfg.get('pack_checkout_enabled'):
                cfg.update(pack_checkout_enabled=True, instant=True, quote_only=False)
            if cfg.get('sticker_pack') and cfg.get('description') == 'Build your own sticker pack with multiple designs and sizes. Upload each sticker and an optional fold-over header. Printing, packaging and assembly are quoted together before payment.':
                cfg['description'] = 'Build your own sticker pack with multiple designs, up to 4 inches per side. Every bag includes a cardstock header, packaging and assembly. Custom header artwork is optional. Package size may vary. Final pricing and artwork are confirmed before payment.'
            if cfg.get('sticker_pack') and cfg.get('description') == 'Build your own sticker pack with multiple designs, up to 4 inches per side. Every bag includes a cardstock header, packaging and assembly. Custom header artwork is optional. Package size may vary. Final pricing and artwork are confirmed before payment.':
                cfg['description'] = 'Build your own sticker pack with multiple designs, up to 4 inches per side. Every bag includes a cardstock header, packaging and assembly. Custom header artwork is optional. Package size may vary. Calculate your bundle price and check out online. Shop proofs are prepared after payment and approved before printing.'
            active, public = row['active'], row['public']
            # Retain old product records for existing jobs while retiring them from sale.
            if (name in ('Embroidered T-shirts', 'Embroidered jackets') or
                    cfg.get('apparel_kind') in ('embroidered_shirt', 'embroidered_jacket')):
                active, public = 0, 0
            if name in ('Die-cut stickers', 'Decals'):
                cfg['contour_customizer'] = True
            if 'banner' in name.lower() or name == 'Custom T-shirts':
                cats = list(dict.fromkeys(cats + ['Events']))
            if name == 'DTF transfers':
                name = 'Custom T-shirts'
                cfg.update(finished_apparel=True, sell_per_sqft='30', setup_price='0', setup_cost='0', cost_per_sqft='0',
                           minimum_price='0', default_width='12', default_height='12', max_width='12', max_height='12',
                           placement_options=[], quantity_only=True, self_approve_artwork=False,
                           description='Custom Gildan Heavy Cotton 5000 shirts. Choose a color, sizes and one print location, then upload your design for proofing.',
                           tiers=[{'from': 1, 'multiplier': '1'}, {'from': 6, 'multiplier': '.9'}, {'from': 12, 'multiplier': '.85'}, {'from': 24, 'multiplier': '.8'}, {'from': 48, 'multiplier': '.75'}])
                cats = ['Apparel', 'Events']
            if name == 'Custom T-shirts':
                cfg.update(finished_apparel=True, shirt_colors=COLORS, shirt_sizes=SIZES,
                           apparel_kind='custom_shirt', digitizing_fee='0',
                           description='Custom Gildan Heavy Cotton 5000 shirts. Choose a color, sizes and one or more print locations, then upload your design for proofing.')
                cats = ['Apparel', 'Events']
            if name == 'Embroidered hats':
                cfg.update(
                    finished_apparel=True, apparel_kind='embroidered_hat', quote_only=True,
                    shirt_colors=COLORS, shirt_sizes=['Adjustable'], digitizing_fee='35',
                    placement_options=HAT_PLACEMENTS,
                    apparel_unit_price=cfg.get('apparel_unit_price') if float(cfg.get('apparel_unit_price') or 0) > 0 else '35',
                    setup_price='0', minimum_price='0', instant=False,
                    description='Choose a hat color and quantity. Product pricing is calculated first, then a one-time $35 digitizing fee is added to the embroidery order.'
                )
                cats = ['Apparel']
            if name == 'Embroidered polos':
                cfg.update(
                    finished_apparel=True, apparel_kind='embroidered_polo', quote_only=True,
                    shirt_colors=COLORS, shirt_sizes=SIZES, digitizing_fee='35',
                    placement_options=CHEST_PLACEMENTS,
                    apparel_unit_price=cfg.get('apparel_unit_price') if float(cfg.get('apparel_unit_price') or 0) > 0 else '35',
                    setup_price='0', minimum_price='0', instant=False,
                    description='Choose polo colors, sizes and chest placement. Product pricing is calculated first, then a one-time $35 digitizing fee is added to the embroidery order.'
                )
                cats = ['Apparel']
            if name == 'Window Graphics':
                cfg.update(
                    storefront_categories=['Storefront'], supports_multiple_dimensions=True,
                    material_options=[
                        {'id':'opaque','label':'Standard opaque vinyl','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','default':True},
                        {'id':'perforated','label':'Perforated window vinyl','sell_per_sqft_adjustment':'3','cost_per_sqft_adjustment':'1.5','default':False},
                    ],
                    description='Window graphics priced by material. Standard opaque vinyl is the base rate; perforated window vinyl costs more. Add each window or panel separately.'
                )
                cats = ['Storefront']
            if name == 'Fleet Window Tinting':
                cfg.update(
                    sell_per_sqft='200', minimum_price='200', instant=False, quote_only=False,
                    quantity_only=True, requires_installation=True, vehicle_details_required=True,
                    tint_package_selector=True, artwork_upload_disabled=True, material_options=[],
                    coverage_options=[
                        {'id':'full_ceramic','label':'Full ceramic — 4 side windows + front and rear windshields','description':'Standard vehicle package. Larger or additional windows cost extra.','multiplier':'3'},
                        {'id':'windshield','label':'Windshield only','description':'Ceramic tint for the front windshield.','multiplier':'1'},
                        {'id':'windshield_fronts','label':'Windshield + 2 front windows','description':'Ceramic tint for the windshield and two front side windows.','multiplier':'1.5'},
                    ],
                    description='Ceramic vehicle tint packages: windshield only $200, windshield plus two front windows $300, or full standard-vehicle tint $600. Larger or additional windows cost extra after review.',
                    quantity_only_note='Choose a ceramic tint package. Vehicle year, make and model are required; larger glass or additional windows are confirmed after review.'
                )
                cats = ['Vehicles', 'Fleet Services']
            if name == 'Storefront Window Tinting':
                cfg.update(
                    unit='sqft', sell_per_sqft='10.5', cost_per_sqft='4.25', minimum_price='75',
                    default_width='44', default_height='92', min_width='1', min_height='1',
                    max_width='54', max_height='1200', instant=False, quote_only=False,
                    supports_multiple_dimensions=True, requires_installation=True,
                    artwork_upload_disabled=True, material_options=[], lamination_options=[],
                    description='Storefront window tinting priced by measured glass area. Add each window or panel separately; installation and film selection are confirmed after review.'
                )
                cats = ['Storefront']
            if name == 'Acrylic Signs':
                cfg.update(
                    unit='sqft', sell_per_sqft='20', cost_per_sqft='0',
                    setup_price='39', setup_cost='0', waste_percent='0',
                    labor_minutes_per_unit='0', minimum_price='69',
                    default_width='12', default_height='18',
                    min_width='1', min_height='1', max_width='120', max_height='120',
                    material_options=ACRYLIC_MATERIAL_OPTIONS,
                    thickness_options=ACRYLIC_THICKNESS_OPTIONS,
                    mounting_options=ACRYLIC_MOUNTING_OPTIONS,
                    lamination_options=[],
                    size_options=[
                        {'label':'12 × 18 in','width':'12','height':'18'},
                        {'label':'18 × 24 in','width':'18','height':'24'},
                        {'label':'24 × 36 in','width':'24','height':'36'},
                        {'label':'24 × 48 in','width':'24','height':'48'},
                    ],
                    supports_installation=True,
                    installation_workflow_id=(signs_workflow['id'] if signs_workflow else row['workflow_id']),
                    instant=True, quote_only=False, self_approve_artwork=False,
                    description='Indoor acrylic wall signs in clear, white or frosted acrylic. Standard 1/8-inch clear or white acrylic is priced online; 1/4-inch acrylic adds 35%, frosted acrylic adds 15%, and standoff hardware adds $25. Installation is quoted after review.'
                )
                cats = ['Storefront', 'Signs']
            if name == 'ACM signs':
                active, public = 0, 0
            if name == 'Banners':
                cats = list(dict.fromkeys(cats + ['Construction & Site Signs']))
            if name == 'Yard signs':
                cats = ['Construction & Site Signs', 'Signs']
            if name == 'Trailer / Food Truck Wraps':
                cats = ['Vehicles', 'Fleet Services']
            if name in ('Acrylic sign face replacement', 'Illuminated Sign Faces'):
                name = 'Illuminated Sign Faces'
                cfg.update(
                    unit='sqft', sell_per_sqft=cfg.get('sell_per_sqft', '22'), cost_per_sqft=cfg.get('cost_per_sqft', '12'),
                    minimum_price=cfg.get('minimum_price', '150'), instant=False, quote_only=True,
                    self_approve_artwork=False,
                    description='Replacement faces for illuminated sign cabinets and lightboxes. Face material, thickness, translucent graphics, retainers, cabinet measurements and installation are confirmed before production.'
                )
                cats = ['Storefront', 'Signs']
            if name in ('Construction signs', 'Aluminum Composite Signs'):
                name = 'Aluminum Composite Signs'
                cfg.update(
                    unit='sqft', sell_per_sqft='14', cost_per_sqft='5',
                    setup_price='0', setup_cost='0', waste_percent='15',
                    labor_minutes_per_unit='0', minimum_price='65',
                    default_width='24', default_height='48',
                    min_width='24', min_height='48', max_width='60', max_height='120',
                    max_short_axis='60', max_long_axis='120', instant=True,
                    quote_only=False, material_options=ACM_MATERIAL_OPTIONS, lamination_options=ACM_LAMINATION_OPTIONS,
                    size_options=[
                        {'label':'2 × 4 ft','width':'24','height':'48'},
                        {'label':'3 × 6 ft','width':'36','height':'72'},
                        {'label':'4 × 8 ft','width':'48','height':'96'},
                        {'label':'5 × 10 ft','width':'60','height':'120'},
                    ],
                    description='Durable aluminum composite (ACM) signs in 3 mm standard or optional 6 mm thickness, with common construction and property-sign sizes from 2 × 4 through 5 × 10 feet.'
                )
                cats = ['Construction & Site Signs', 'Storefront', 'Signs']
            if name == 'High-Density Board Signs':
                cfg.update(
                    unit='sqft', sell_per_sqft='20', cost_per_sqft='6',
                    setup_price='0', setup_cost='0', waste_percent='15',
                    labor_minutes_per_unit='0', minimum_price='240',
                    default_width='36', default_height='48',
                    min_width='36', min_height='36',
                    min_short_axis='36', min_long_axis='48',
                    max_width='96', max_height='96',
                    max_short_axis='48', max_long_axis='96',
                    instant=True, quote_only=False, self_approve_artwork=False,
                    size_options=[
                        {'label':'3 × 4 ft','width':'36','height':'48'},
                        {'label':'4 × 6 ft','width':'48','height':'72'},
                        {'label':'4 × 8 ft','width':'48','height':'96'},
                    ],
                    description='Flat printed outdoor sign on standard 1/2-inch high-density urethane board. Standard sizes start at 3 × 4 feet at $20/sq ft. Routed, carved, dimensional, painted or specialty-finished HDU work is quoted separately.'
                )
                cats = ['Construction & Site Signs', 'Signs']
            if name == 'Roll-up banners':
                cfg.update(
                    unit='sqft', sell_per_sqft='8.181818', cost_per_sqft='0', minimum_price='150',
                    default_width='33', default_height='80', min_width='33', min_height='80',
                    max_width='33', max_height='80', instant=True, quote_only=False, quantity_only=True,
                    quantity_only_note='$150 each, including the 33 × 80 inch printed banner and roll-up stand.',
                    size_options=[], material_options=[], lamination_options=[],
                    description='One 33 × 80 inch roll-up banner with the printed banner and retractable stand included. Starts at $150.'
                )
                cats = ['Storefront', 'Events']
            if name == 'A-Frame inserts':
                cfg.update(
                    unit='sqft', sell_per_sqft='0', cost_per_sqft='0', setup_price='0', setup_cost='0',
                    waste_percent='0', labor_minutes_per_unit='0', minimum_price='0',
                    default_width='24', default_height='36', min_width='24', min_height='36',
                    max_width='24', max_height='36', instant=True, quote_only=False,
                    quantity_only=True,
                    quantity_only_note='Standard 24 x 36 inch inserts. One insert is $49, two inserts are $80. Add an A-frame stand for $99.',
                    quantity_presets=[1, 2],
                    quantity_price_table=[
                        {'quantity': 1, 'total': '49'},
                        {'quantity': 2, 'total': '80'},
                    ],
                    price_table_base_width='24', price_table_base_height='36', price_table_size_weight='1',
                    material_options=[
                        {'id':'inserts','label':'Printed inserts only','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','flat_price_adjustment':'0','flat_cost_adjustment':'0','default':True},
                        {'id':'with_frame','label':'Add A-frame stand — +$99','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','flat_price_adjustment':'99','flat_cost_adjustment':'0','default':False},
                    ],
                    description='Standard 24 x 36 inch printed A-frame inserts. One insert is $49, two inserts are $80, and the A-frame stand is an extra $99.'
                )
                cats = ['Storefront', 'Events']
            if name in ('1/4 inch foam board', 'Foam boards'):
                name = 'Foam boards'
                cfg.update(
                    unit='sqft', sell_per_sqft='4', cost_per_sqft='2', minimum_price='25',
                    default_width='24', default_height='36', min_width='1', min_height='1',
                    max_width='48', max_height='96', max_short_axis='48', max_long_axis='96',
                    instant=True, quote_only=False, quantity_only=False,
                    material_options=[
                        {'id':'quarter','label':'1/4 inch foam board — $4/sq ft','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','default':True},
                        {'id':'half','label':'1/2 inch foam board — $6/sq ft','sell_per_sqft_adjustment':'2','cost_per_sqft_adjustment':'1','default':False},
                    ],
                    size_options=[
                        {'label':'18 × 24 in','width':'18','height':'24'},
                        {'label':'24 × 36 in','width':'24','height':'36'},
                        {'label':'36 × 48 in','width':'36','height':'48'},
                        {'label':'48 × 96 in','width':'48','height':'96'},
                    ],
                    description='Printed foam board in 1/4-inch or 1/2-inch thickness. Maximum finished sheet size is 4 × 8 feet.'
                )
                cats = ['Storefront', 'Events']
            if name == '1/2 inch foam board':
                active, public = 0, 0
            cfg['storefront_categories'] = cats
            if (cfg != json.loads(row['config']) or name != row['name']
                    or active != row['active'] or public != row['public']):
                conn.execute('UPDATE products SET name=?,active=?,public=?,config=?,version=version+1,updated_at=? WHERE id=?',
                             (name, active, public, json.dumps(cfg), now(), row['id']))
        workflow = conn.execute('SELECT id FROM workflows ORDER BY id LIMIT 1').fetchone()['id']
        additions = {
            'Roll-up banners': dict(
                category='Events', storefront_categories=['Storefront','Events'], unit='sqft',
                sell_per_sqft='8.181818', cost_per_sqft='0', setup_price='0', setup_cost='0',
                waste_percent='0', labor_minutes_per_unit='0', minimum_price='150',
                default_width='33', default_height='80', min_width='33', min_height='80', max_width='33', max_height='80',
                instant=True, quantity_only=True,
                quantity_only_note='$150 each, including the 33 × 80 inch printed banner and roll-up stand.',
                description='One 33 × 80 inch roll-up banner with the printed banner and retractable stand included. Starts at $150.'
            ),
            'Foam boards': dict(
                category='Storefront', storefront_categories=['Storefront','Events'], unit='sqft',
                sell_per_sqft='4', cost_per_sqft='2', setup_price='0', setup_cost='0',
                waste_percent='0', labor_minutes_per_unit='0', minimum_price='25',
                default_width='24', default_height='36', min_width='1', min_height='1', max_width='48', max_height='96',
                max_short_axis='48', max_long_axis='96', instant=True,
                material_options=[
                    {'id':'quarter','label':'1/4 inch foam board — $4/sq ft','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','default':True},
                    {'id':'half','label':'1/2 inch foam board — $6/sq ft','sell_per_sqft_adjustment':'2','cost_per_sqft_adjustment':'1','default':False},
                ],
                size_options=[
                    {'label':'18 × 24 in','width':'18','height':'24'},
                    {'label':'24 × 36 in','width':'24','height':'36'},
                    {'label':'36 × 48 in','width':'36','height':'48'},
                    {'label':'48 × 96 in','width':'48','height':'96'},
                ],
                description='Printed foam board in 1/4-inch or 1/2-inch thickness. Maximum finished sheet size is 4 × 8 feet.'
            ),
            'Storefront Window Tinting': dict(
                category='Storefront', storefront_categories=['Storefront'], unit='sqft',
                sell_per_sqft='10.5', cost_per_sqft='4.25', setup_price='0', setup_cost='0',
                waste_percent='0', labor_minutes_per_unit='0', minimum_price='75',
                default_width='44', default_height='92', min_width='1', min_height='1', max_width='54', max_height='1200',
                instant=False, supports_multiple_dimensions=True, requires_installation=True,
                artwork_upload_disabled=True,
                description='Storefront window tinting priced by measured glass area. Add each window or panel separately; installation and film selection are confirmed after review.'
            ),
            'A-Frame inserts': dict(
                category='Storefront', storefront_categories=['Storefront','Events'], unit='sqft',
                sell_per_sqft='0', cost_per_sqft='0', setup_price='0', setup_cost='0',
                waste_percent='0', labor_minutes_per_unit='0', minimum_price='0',
                default_width='24', default_height='36', min_width='24', min_height='36', max_width='24', max_height='36',
                instant=True, quantity_only=True,
                quantity_only_note='Standard 24 x 36 inch inserts. One insert is $49, two inserts are $80. Add an A-frame stand for $99.',
                quantity_presets=[1, 2],
                quantity_price_table=[
                    {'quantity': 1, 'total': '49'},
                    {'quantity': 2, 'total': '80'},
                ],
                price_table_base_width='24', price_table_base_height='36', price_table_size_weight='1',
                material_options=[
                    {'id':'inserts','label':'Printed inserts only','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','flat_price_adjustment':'0','flat_cost_adjustment':'0','default':True},
                    {'id':'with_frame','label':'Add A-frame stand — +$99','sell_per_sqft_adjustment':'0','cost_per_sqft_adjustment':'0','flat_price_adjustment':'99','flat_cost_adjustment':'0','default':False},
                ],
                description='Standard 24 x 36 inch printed A-frame inserts. One insert is $49, two inserts are $80, and the A-frame stand is an extra $99.'
            ),
            'Acrylic Signs': dict(
                category='Storefront', storefront_categories=['Storefront','Signs'], unit='sqft',
                sell_per_sqft='20', cost_per_sqft='0', setup_price='39', setup_cost='0',
                waste_percent='0', labor_minutes_per_unit='0', minimum_price='69',
                default_width='12', default_height='18', min_width='1', min_height='1',
                max_width='120', max_height='120', instant=True, quote_only=False,
                self_approve_artwork=False, material_options=ACRYLIC_MATERIAL_OPTIONS,
                thickness_options=ACRYLIC_THICKNESS_OPTIONS,
                mounting_options=ACRYLIC_MOUNTING_OPTIONS,
                supports_installation=True,
                size_options=[
                    {'label':'12 × 18 in','width':'12','height':'18'},
                    {'label':'18 × 24 in','width':'18','height':'24'},
                    {'label':'24 × 36 in','width':'24','height':'36'},
                    {'label':'24 × 48 in','width':'24','height':'48'},
                ],
                installation_workflow_id=(signs_workflow['id'] if signs_workflow else None),
                description='Indoor acrylic wall signs in clear, white or frosted acrylic. Standard 1/8-inch clear or white acrylic is priced online; 1/4-inch acrylic adds 35%, frosted acrylic adds 15%, and standoff hardware adds $25. Installation is quoted after review.'
            ),
            'Aluminum Composite Signs': dict(
                category='Construction & Site Signs', storefront_categories=['Construction & Site Signs','Storefront','Signs'], unit='sqft',
                sell_per_sqft='14', cost_per_sqft='5', setup_price='0', setup_cost='0',
                waste_percent='15', labor_minutes_per_unit='0', minimum_price='65',
                default_width='24', default_height='48', min_width='24', min_height='48', max_width='60', max_height='120',
                max_short_axis='60', max_long_axis='120', instant=True,
                material_options=ACM_MATERIAL_OPTIONS, lamination_options=ACM_LAMINATION_OPTIONS,
                size_options=[
                    {'label':'2 × 4 ft','width':'24','height':'48'},
                    {'label':'3 × 6 ft','width':'36','height':'72'},
                    {'label':'4 × 8 ft','width':'48','height':'96'},
                    {'label':'5 × 10 ft','width':'60','height':'120'},
                ],
                description='Durable aluminum composite (ACM) signs in 3 mm standard or optional 6 mm thickness, with common construction and property-sign sizes from 2 × 4 through 5 × 10 feet.'
            ),
            'High-Density Board Signs': dict(
                category='Construction & Site Signs', storefront_categories=['Construction & Site Signs','Signs'], unit='sqft',
                sell_per_sqft='20', cost_per_sqft='6', setup_price='0', setup_cost='0',
                waste_percent='15', labor_minutes_per_unit='0', minimum_price='240',
                default_width='36', default_height='48', min_width='36', min_height='36',
                min_short_axis='36', min_long_axis='48',
                max_width='96', max_height='96', max_short_axis='48', max_long_axis='96',
                instant=True, quote_only=False, self_approve_artwork=False,
                size_options=[
                    {'label':'3 × 4 ft','width':'36','height':'48'},
                    {'label':'4 × 6 ft','width':'48','height':'72'},
                    {'label':'4 × 8 ft','width':'48','height':'96'},
                ],
                description='Flat printed outdoor sign on standard 1/2-inch high-density urethane board. Standard sizes start at 3 × 4 feet at $20/sq ft. Routed, carved, dimensional, painted or specialty-finished HDU work is quoted separately.'
            ),
        }
        for name, kind in (('Embroidered hoodies', 'embroidered_hoodie'),):
            additions[name] = dict(
                category='Apparel', storefront_categories=['Apparel'], unit='piece',
                sell_per_sqft='0', cost_per_sqft='0', setup_price='0', setup_cost='0',
                waste_percent='0', labor_minutes_per_unit='0', minimum_price='0',
                default_width='3.5', default_height='3.5', min_width='1', min_height='1',
                max_width='12', max_height='12', instant=False, quote_only=True,
                finished_apparel=True, apparel_kind=kind, apparel_unit_price='35',
                digitizing_fee='35', shirt_colors=COLORS, shirt_sizes=SIZES,
                placement_options=CHEST_PLACEMENTS, self_approve_artwork=False,
                description=f'Choose {name.lower()}, color, sizes and chest placement. Upload a logo for a digital embroidery preview. Garment and stitch pricing is confirmed by the shop; a one-time $35 digitizing fee applies.'
            )
        additions['Sticker packs'] = dict(
            category='Stickers', storefront_categories=['Stickers','Events'], unit='piece',
            sticker_pack=True, pack_checkout_enabled=True, instant=True, quote_only=False, self_approve_artwork=False,
            sell_per_sqft='0', cost_per_sqft='0', setup_price='0', setup_cost='0',
            minimum_price='0', labor_minutes_per_unit='0', waste_percent='0',
            default_width='1', default_height='1',
            description='Build your own sticker pack with multiple designs, up to 4 inches per side. Every bag includes a cardstock header, packaging and assembly. Custom header artwork is optional. Package size may vary. Calculate your bundle price and check out online. Shop proofs are prepared after payment and approved before printing.')
        # Provisional 3D sign products. Customer prices use current online comparables;
        # internal costs are placeholder estimates backsolved to the configured 40% margin
        # at the default $35/hr labor and 10% overhead, not supplier quotations.
        additions.update({
            '3D Printed Desk Logo Sign': dict(
                category='Signs', storefront_categories=['Signs'],
                unit='piece', sell_per_sqft='173.2', cost_per_sqft='173.2',
                setup_price='0', setup_cost='0', waste_percent='0', labor_minutes_per_unit='20',
                minimum_price='0', min_quantity='1', max_quantity='100',
                default_width='5', default_height='3.5', min_width='5', min_height='3.5',
                max_width='5', max_height='3.5', instant=True, quantity_only=True,
                quantity_only_note='5 x 3.5 inch indoor desk logo sign. $59.99 each. Complex artwork or special finishes require a custom quote.',
                quantity_price_table=[
                    {'quantity':1,'total':'59.99'},
                    {'quantity':2,'total':'119.98'},
                    {'quantity':5,'total':'299.95'},
                    {'quantity':10,'total':'599.90'},
                ],
                price_table_base_width='5', price_table_base_height='3.5', price_table_size_weight='0',
                description='Indoor freestanding 3D printed logo sign, 5 x 3.5 inches, up to two standard colors. Complex artwork, custom finishes, or larger sizes need a custom quote.'
            ),
            'Raised 3D Logo Wall Sign': dict(
                category='Signs', storefront_categories=['Signs','Storefront'],
                unit='piece', sell_per_sqft='83.34', cost_per_sqft='83.34',
                setup_price='0', setup_cost='0', waste_percent='0', labor_minutes_per_unit='45',
                minimum_price='0', min_quantity='1', max_quantity='100',
                default_width='12', default_height='8', min_width='12', min_height='8',
                max_width='12', max_height='8', instant=True, quantity_only=True,
                quantity_only_note='12 x 8 inch unlit indoor wall logo sign. $149.99 each. Mounting and installation are quoted separately.',
                quantity_price_table=[
                    {'quantity':1,'total':'149.99'},
                    {'quantity':2,'total':'299.98'},
                    {'quantity':5,'total':'749.95'},
                    {'quantity':10,'total':'1499.90'},
                ],
                price_table_base_width='12', price_table_base_height='8', price_table_size_weight='0',
                description='Raised 3D printed indoor logo sign, 12 x 8 inches, unlit. Mounting hardware, installation, detailed artwork conversion, or custom finish may add cost; request a custom quote for those options.'
            ),
            'Illuminated 3D Logo Sign': dict(
                category='Signs', storefront_categories=['Signs','Storefront'],
                unit='piece', sell_per_sqft='315.7', cost_per_sqft='315.7',
                setup_price='0', setup_cost='0', waste_percent='0', labor_minutes_per_unit='60',
                minimum_price='0', min_quantity='1', max_quantity='100',
                default_width='12', default_height='8', min_width='12', min_height='8',
                max_width='12', max_height='8', instant=True, quantity_only=True,
                quantity_only_note='12 x 8 inch indoor illuminated logo sign. $449.99 each. Lighting color and power setup are confirmed before production.',
                quantity_price_table=[
                    {'quantity':1,'total':'449.99'},
                    {'quantity':2,'total':'899.98'},
                    {'quantity':5,'total':'2249.95'},
                    {'quantity':10,'total':'4499.90'},
                ],
                price_table_base_width='12', price_table_base_height='8', price_table_size_weight='0',
                description='12 x 8 inch indoor illuminated 3D logo sign. Lighting color and power setup are confirmed before production. Larger signs, premium finishes, or installation require a custom quote.'
            ),
        })
        additions['Illuminated House and Building Numbers'] = dict(
            category='Signs', storefront_categories=['Signs','Storefront'], unit='piece',
            instant=False, quote_only=True, default_width='28', default_height='8',
            minimum_price='0', setup_price='0', setup_cost='0', labor_minutes_per_unit='0',
            sell_per_sqft='0', cost_per_sqft='0', max_quantity='100',
            description='Custom 3D printed illuminated address numbers for homes, offices and multi-building properties. Choose a shared plaque or individual numerals. Enter the characters and approximate overall size for one sign. We quote the lighting, mounting surface, exposure and installation scope for your location.')
        for product_name, values in additions.items():
            if conn.execute('SELECT id FROM products WHERE name=?', (product_name,)).fetchone():
                continue
            category = values.pop('category')
            cfg = validate_config(values)
            product_workflow = signs_workflow['id'] if product_name == 'Acrylic Signs' and signs_workflow else workflow
            conn.execute('INSERT INTO products(name,category,active,public,workflow_id,config,updated_at) VALUES(?,?,1,1,?,?,?)',
                         (product_name, category, product_workflow, json.dumps(cfg), now()))


        # Upgrade existing fixed-size listings and newly seeded catalogs once.
        row = conn.execute('SELECT id, config FROM products WHERE name=?', ('Raised 3D Logo Wall Sign',)).fetchone()
        if row:
            cfg = json.loads(row['config'])
            legacy_preset = cfg.get('quantity_only') and cfg.get('quantity_price_table')
            old_area_rate = str(cfg.get('sell_per_sqft')).split('.')[0] == '225' and '$149.99 minimum per sign' in cfg.get('description', '')
            retired_minimum = '$85 minimum per sign' in cfg.get('description', '')
            if legacy_preset or old_area_rate or retired_minimum:
                cfg.update(quantity_only=False, quantity_only_note='', quantity_price_table=[],
                           unit='sqft', sell_per_sqft='127.50', min_width='1', min_height='1',
                           max_width='48', max_height='48', minimum_price='0',
                           description='Unlit indoor 3D printed wall logo. Enter the overall width and height of the assembled logo in inches. Standard designs are $127.50 per square foot. A 12 × 8 inch sign is $85. The standard $35 order minimum applies to the cart. Detailed artwork, intricate shapes, specialty finishes, hardware and installation are quoted separately.')
                conn.execute('UPDATE products SET config=?,version=version+1,updated_at=? WHERE id=?',
                             (json.dumps(validate_config(cfg)), now(), row['id']))

        # Remove the retired draft label only from the original notes on the three released presets.
        # Leave owner-edited copy and all price inputs alone.
        published_sign_notes = {
            "3D Printed Desk Logo Sign": "Preset 5 x 3.5 inch indoor desk logo sign. Placeholder price: $59.99 each. Complex artwork or special finishes require a custom quote.",
            "Raised 3D Logo Wall Sign": "Preset 12 x 8 inch unlit indoor wall logo sign. Placeholder price: $149.99 each. Mounting and installation are quoted separately.",
            "Illuminated 3D Logo Sign": "Preset 12 x 8 inch indoor illuminated logo sign. Placeholder price: $449.99 each. Lighting color and power setup are confirmed before production.",
        }
        for name, draft_note in published_sign_notes.items():
            row = conn.execute('SELECT id,config FROM products WHERE name=?', (name,)).fetchone()
            if row:
                cfg = json.loads(row['config'])
                original = cfg.copy()
                if cfg.get('quantity_only_note') == draft_note:
                    cfg['quantity_only_note'] = draft_note.replace('Placeholder price: ', '', 1)
                for field in ('quantity_only_note', 'description'):
                    value = cfg.get(field, '')
                    if value.startswith('Preset '):
                        cfg[field] = value[len('Preset '):]
                if cfg != original:
                    conn.execute('UPDATE products SET config=?,version=version+1,updated_at=? WHERE id=?',
                                 (json.dumps(cfg), now(), row['id']))

        # Apply the shop-wide $35 cart minimum to standard print products,
        # including saved products from earlier versions. Existing fabricated
        # signage and fixed-price service minimums remain unchanged.
        for row in conn.execute('SELECT id,name,category,config FROM products').fetchall():
            if not cart_minimum_only_product(row['name'], row['category']):
                continue
            cfg = json.loads(row['config'])
            updated = normalize_product_minimum(row['name'], row['category'], cfg)
            if updated != cfg:
                conn.execute('UPDATE products SET config=?,version=version+1,updated_at=? WHERE id=?',
                             (json.dumps(updated), now(), row['id']))


def garment_selection(item, qty, cfg, product_name):
    color = item.get('shirt_color')
    sizes = item.get('size_quantities')
    placements = item.get('print_locations')
    colors = cfg.get('shirt_colors') or COLORS
    allowed_sizes = cfg.get('shirt_sizes') or SIZES
    if color not in colors or not isinstance(sizes, dict) or not sizes or set(sizes) - set(allowed_sizes):
        raise HTTPException(422, 'Choose an apparel color and size quantities.')
    if any(type(q) is not int or q < 0 or q > 100000 for q in sizes.values()) or sum(sizes.values()) != qty:
        raise HTTPException(422, 'Apparel size quantities must add up to the total quantity.')
    kind = cfg.get('apparel_kind', 'custom_shirt')
    if kind == 'custom_shirt':
        if not isinstance(placements, list) or not 1 <= len(placements) <= len(PRINTS) or len(set(placements)) != len(placements) or any(p not in PRINTS for p in placements):
            raise HTTPException(422, 'Choose one or more valid print locations.')
        unit_price = sum(PRINT_PRICES[p] for p in placements)
        garment = 'Gildan 5000'
        placement_labels = [PRINTS[p] for p in placements]
    else:
        options = {p['id']: p['label'].split(' — ')[0] for p in cfg.get('placement_options', [])}
        if not isinstance(placements, list) or len(placements) != 1 or placements[0] not in options:
            raise HTTPException(422, 'Choose a valid embroidery placement.')
        unit_price = float(cfg.get('apparel_unit_price') or cfg.get('setup_price') or 0)
        garment = EMBROIDERY_KINDS.get(kind, product_name)
        placement_labels = [options[placements[0]]]
    description = garment + ' / ' + color + ' / ' + ', '.join(f'{s}: {q}' for s, q in sizes.items() if q) + ' / ' + ', '.join(placement_labels)
    preview = None
    text_line_count = 0
    if kind != 'custom_shirt' and item.get('embroidery_preview') is not None:
        preview = validate_embroidery_preview(item['embroidery_preview'], cfg, placements[0])
        description += f' / embroidery {preview["width"]:g} x {preview["height"]:g} in'
        if preview.get('text'):
            text_line_count = sum(bool(str(preview['text'].get(key) or '').strip()) for key in ('line1', 'line2'))
            description += (f' / {preview["text"]["placement"].replace("_", " ")} text'
                            f' / {text_line_count} personalized line{"s" if text_line_count != 1 else ""}'
                            f' @ ${EMBROIDERY_TEXT_LINE_PRICE} each per garment')
    return unit_price, int(float(cfg.get('digitizing_fee', 0))), description, preview, text_line_count


def validate_embroidery_preview(value, cfg, placement):
    """Only placement instructions are accepted here; artwork remains a private job upload."""
    if not isinstance(value, dict):
        raise HTTPException(422, 'Invalid embroidery preview.')
    option = next((p for p in cfg.get('placement_options', []) if p['id'] == placement), None)
    if not option:
        raise HTTPException(422, 'Choose a valid embroidery placement.')
    try:
        width, height = float(value['width']), float(value['height'])
        x, y = float(value['offset_x']), float(value['offset_y'])
    except (ValueError, TypeError, KeyError):
        raise HTTPException(422, 'Enter valid embroidery dimensions and position.')
    import math
    limit = 0.35 if placement == 'front' else 0.75
    if (not all(math.isfinite(v) for v in (width, height, x, y)) or
            width < 0.5 or height < 0.2 or width > float(option['width']) or
            height > float(option['height']) or abs(x) > limit or abs(y) > limit):
        raise HTTPException(422, 'Embroidery size or placement exceeds the garment area.')
    colors = value.get('thread_colors')
    if (not isinstance(colors, list) or not 1 <= len(colors) <= 8 or
            any(not isinstance(c, str) or not re.fullmatch(r'#[0-9a-fA-F]{6}', c) for c in colors)):
        raise HTTPException(422, 'Choose 1 to 8 thread colors.')
    result = {'width': round(width, 2), 'height': round(height, 2),
              'offset_x': round(x, 2), 'offset_y': round(y, 2),
              'thread_colors': [c.lower() for c in colors]}
    text = value.get('text') or {}
    if isinstance(text, dict) and text.get('enabled'):
        other = {'left_chest': 'right_chest', 'right_chest': 'left_chest'}.get(placement)
        other_option = next((p for p in cfg.get('placement_options', []) if p['id'] == other), None)
        if not other_option:
            raise HTTPException(422, 'Second-side text embroidery is only available for chest placements.')
        line1 = str(text.get('line1') or '').strip()
        line2 = str(text.get('line2') or '').strip()
        if not line1 and not line2:
            raise HTTPException(422, 'Enter text for the second embroidery side.')
        if any(len(line) > 40 or re.search(r'[\x00-\x1f\x7f]', line) for line in (line1, line2)):
            raise HTTPException(422, 'Embroidery text must be 40 characters or fewer per line.')
        try:
            text_width = float(text.get('width', 3))
        except (ValueError, TypeError):
            raise HTTPException(422, 'Enter a valid embroidery text width.')
        text_color = str(text.get('thread_color') or result['thread_colors'][0]).lower()
        if (not math.isfinite(text_width) or text_width < 0.75 or
                text_width > float(other_option['width']) or
                not re.fullmatch(r'#[0-9a-fA-F]{6}', text_color)):
            raise HTTPException(422, 'Second-side embroidery text exceeds the garment area.')
        result['text'] = {'enabled': True, 'placement': other, 'line1': line1[:40],
                          'line2': line2[:40], 'width': round(text_width, 2),
                          'thread_color': text_color}
    return result
