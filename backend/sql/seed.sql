BEGIN;

INSERT INTO food (food_name, food_desc, img_url, wins, losses, rating) VALUES
    ('Bangi', 'A sweet, refreshing melon.', 'https://upload.wikimedia.org/wikipedia/commons/0/0c/Korean_melon-Chamoe-01.jpg?utm_source=bn.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', 3, 3, 776),
    ('Pizza', 'A classic pizza, without pineapple.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Pizza-3007395.jpg/1920px-Pizza-3007395.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail', 3, 3, 786),
    ('Ramen', 'Noodles in a savory broth.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Shoyu_Ramen%EF%BC%88Tokyo_Ramen%EF%BC%89_-_01.jpg/1280px-Shoyu_Ramen%EF%BC%88Tokyo_Ramen%EF%BC%89_-_01.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail', 3, 3, 799),
    ('Sushi', 'Vinegared rice with a variety of toppings.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Typical_japanese_sushi_set.jpg/500px-Typical_japanese_sushi_set.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail', 3, 3, 809),
    ('Tacos', 'A tortilla filled with savory goodness.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/01_Tacos_al_Pastor.jpg/500px-01_Tacos_al_Pastor.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail', 3, 3, 806),
    ('Biryani', 'Fragrant spiced rice with vegetables or meat.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/%22Hyderabadi_Dum_Biryani%22.jpg/1920px-%22Hyderabadi_Dum_Biryani%22.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail', 3, 3, 803),
    ('Poutine', 'Fries topped with cheese curds and gravy.', 'https://upload.wikimedia.org/wikipedia/commons/c/cc/Food_at_WIkimanian_2017_02.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', 3, 3, 801),
    ('Dumplings', 'Savory fillings wrapped in dough.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/df/Pelmeni_Russian.jpg/1920px-Pelmeni_Russian.jpg?utm_source=en.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail', 3, 3, 805),
    ('Mango Sticky Rice', 'Sweet mango served with coconut sticky rice.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Mango_sticy_rice_%283859549574%29.jpg/500px-Mango_sticy_rice_%283859549574%29.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail', 3, 3, 807),
    ('Falafel', 'Crispy chickpea patties with herbs and spices.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Falafels_2.jpg/960px-Falafels_2.jpg?utm_source=en.wikipedia.org&utm_campaign=parser&utm_content=thumbnail', 3, 3, 808);

INSERT INTO matchups (
    winner_id,
    loser_id,
    winner_rating_after,
    loser_rating_after,
    matchup_time
)
SELECT
    winner.food_id,
    loser.food_id,
    matchup.winner_rating_after,
    matchup.loser_rating_after,
    NOW() - INTERVAL '30 days' + matchup.matchup_number * INTERVAL '1 hour'
FROM (
    VALUES
        (1, 'Bangi', 'Pizza', 825, 775),
        (2, 'Bangi', 'Ramen', 848, 777),
        (3, 'Bangi', 'Sushi', 870, 778),
        (4, 'Pizza', 'Ramen', 800, 752),
        (5, 'Pizza', 'Sushi', 823, 755),
        (6, 'Pizza', 'Tacos', 846, 777),
        (7, 'Ramen', 'Sushi', 777, 730),
        (8, 'Ramen', 'Tacos', 802, 752),
        (9, 'Ramen', 'Biryani', 827, 775),
        (10, 'Sushi', 'Tacos', 757, 725),
        (11, 'Sushi', 'Biryani', 783, 749),
        (12, 'Sushi', 'Poutine', 809, 774),
        (13, 'Tacos', 'Biryani', 752, 722),
        (14, 'Tacos', 'Poutine', 779, 747),
        (15, 'Tacos', 'Dumplings', 806, 773),
        (16, 'Biryani', 'Poutine', 749, 720),
        (17, 'Biryani', 'Dumplings', 776, 746),
        (18, 'Biryani', 'Mango Sticky Rice', 803, 773),
        (19, 'Poutine', 'Dumplings', 747, 719),
        (20, 'Poutine', 'Mango Sticky Rice', 774, 746),
        (21, 'Poutine', 'Falafel', 801, 773),
        (22, 'Dumplings', 'Mango Sticky Rice', 746, 719),
        (23, 'Dumplings', 'Falafel', 773, 746),
        (24, 'Dumplings', 'Bangi', 805, 838),
        (25, 'Mango Sticky Rice', 'Falafel', 746, 719),
        (26, 'Mango Sticky Rice', 'Bangi', 777, 807),
        (27, 'Mango Sticky Rice', 'Pizza', 807, 816),
        (28, 'Falafel', 'Bangi', 750, 776),
        (29, 'Falafel', 'Pizza', 780, 786),
        (30, 'Falafel', 'Ramen', 808, 799)
) AS matchup(matchup_number, winner_name, loser_name, winner_rating_after, loser_rating_after)
JOIN food AS winner ON winner.food_name = matchup.winner_name
JOIN food AS loser ON loser.food_name = matchup.loser_name
ORDER BY matchup.matchup_number;

INSERT INTO royal_lineage (food_id, start_timestamp, end_timestamp)
SELECT
    food.food_id,
    reign.start_timestamp,
    reign.end_timestamp
FROM (
    VALUES
        ('Bangi', NOW() - INTERVAL '30 days', NOW() - INTERVAL '24 days'),
        ('Pizza', NOW() - INTERVAL '24 days', NOW() - INTERVAL '18 days'),
        ('Ramen', NOW() - INTERVAL '18 days', NOW() - INTERVAL '12 days'),
        ('Sushi', NOW() - INTERVAL '12 days', NOW() - INTERVAL '6 days'),
        ('Falafel', NOW() - INTERVAL '6 days', NULL::timestamptz)
) AS reign(food_name, start_timestamp, end_timestamp)
JOIN food ON food.food_name = reign.food_name;

COMMIT;
