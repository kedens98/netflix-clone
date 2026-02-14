import PocketBase from 'pocketbase';

const pb = new PocketBase(process.env.PB_URL || 'http://127.0.0.1:8090');

const TMDB = 'https://image.tmdb.org/t/p';

// ============================================================
// DATA
// ============================================================

const GENRES = [
	{ name: 'Action', slug: 'action' },
	{ name: 'Comedy', slug: 'comedy' },
	{ name: 'Drama', slug: 'drama' },
	{ name: 'Thriller', slug: 'thriller' },
	{ name: 'Sci-Fi', slug: 'sci-fi' },
	{ name: 'Horror', slug: 'horror' },
	{ name: 'Romance', slug: 'romance' },
	{ name: 'Documentary', slug: 'documentary' },
	{ name: 'Animation', slug: 'animation' },
	{ name: 'Fantasy', slug: 'fantasy' },
	{ name: 'Crime', slug: 'crime' },
	{ name: 'Mystery', slug: 'mystery' },
	{ name: 'Adventure', slug: 'adventure' },
	{ name: 'Family', slug: 'family' },
	{ name: 'Musical', slug: 'musical' },
];

interface TitleData {
	name: string;
	type: 'movie' | 'series';
	description: string;
	release_year: number;
	maturity_rating: string;
	duration: number;
	poster_path: string;
	backdrop_path: string;
	featured: boolean;
	genres: string[];
	seasons?: number;
}

const TITLES: TitleData[] = [
	// ---- MOVIES (62) ----
	{ name: 'The Shawshank Redemption', type: 'movie', description: 'A banker convicted of uxoricide forms a life-changing friendship with a fellow inmate.', release_year: 1994, maturity_rating: 'R', duration: 142, poster_path: '/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg', backdrop_path: '/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg', featured: true, genres: ['drama', 'crime'] },
	{ name: 'The Dark Knight', type: 'movie', description: 'Batman raises the stakes in his war on crime to dismantle the remaining criminal organizations that plague Gotham.', release_year: 2008, maturity_rating: 'PG-13', duration: 152, poster_path: '/qJ2tW6WMUDux911BytUy3PwzifO.jpg', backdrop_path: '/nMKdUUepR0i5zn0y1T4CsSB5ez.jpg', featured: true, genres: ['action', 'crime', 'thriller'] },
	{ name: 'Inception', type: 'movie', description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.', release_year: 2010, maturity_rating: 'PG-13', duration: 148, poster_path: '/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg', backdrop_path: '/s3TBrRGB1iav7gFOCNx3H31MoES.jpg', featured: true, genres: ['action', 'sci-fi', 'thriller'] },
	{ name: 'Interstellar', type: 'movie', description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.', release_year: 2014, maturity_rating: 'PG-13', duration: 169, poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', backdrop_path: '/xJHokMbljvjADYdit5fK1DDNfvJ.jpg', featured: false, genres: ['sci-fi', 'adventure', 'drama'] },
	{ name: 'Parasite', type: 'movie', description: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.', release_year: 2019, maturity_rating: 'R', duration: 132, poster_path: '/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', backdrop_path: '/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg', featured: false, genres: ['thriller', 'drama', 'comedy'] },
	{ name: 'The Matrix', type: 'movie', description: 'A computer programmer discovers that reality as he knows it is a simulation created by machines.', release_year: 1999, maturity_rating: 'R', duration: 136, poster_path: '/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg', backdrop_path: '/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg', featured: false, genres: ['action', 'sci-fi'] },
	{ name: 'Pulp Fiction', type: 'movie', description: 'The lives of two mob hitmen, a boxer, a gangster and his wife intertwine in four tales of violence and redemption.', release_year: 1994, maturity_rating: 'R', duration: 154, poster_path: '/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg', backdrop_path: '/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg', featured: false, genres: ['crime', 'thriller'] },
	{ name: 'Fight Club', type: 'movie', description: 'An insomniac office worker and a devil-may-care soap maker form an underground fight club.', release_year: 1999, maturity_rating: 'R', duration: 139, poster_path: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', backdrop_path: '/hZkgoQYus5dXo3H8T7Uef6DNknx.jpg', featured: false, genres: ['drama', 'thriller'] },
	{ name: 'Forrest Gump', type: 'movie', description: 'The presidencies of Kennedy and Johnson, the Vietnam War, and other events unfold from the perspective of an Alabama man.', release_year: 1994, maturity_rating: 'PG-13', duration: 142, poster_path: '/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg', backdrop_path: '/3h1JZGDhZ8nzxdgvkxha0qBqi05.jpg', featured: false, genres: ['drama', 'romance', 'comedy'] },
	{ name: 'The Godfather', type: 'movie', description: 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant youngest son.', release_year: 1972, maturity_rating: 'R', duration: 175, poster_path: '/3bhkrj58Vtu7enYsRolD1fZdja1.jpg', backdrop_path: '/tmU7GeKVybMWFButWEGl2M4GeiP.jpg', featured: false, genres: ['crime', 'drama'] },
	{ name: 'Gladiator', type: 'movie', description: 'A former Roman general sets out to exact vengeance against the corrupt emperor who murdered his family.', release_year: 2000, maturity_rating: 'R', duration: 155, poster_path: '/ty8TGRuvJLPUmAR1H1nRIsgCnYL.jpg', backdrop_path: '/hbdHkTU1WRwWMaJA3dsJIbMiH7z.jpg', featured: false, genres: ['action', 'adventure', 'drama'] },
	{ name: 'The Avengers', type: 'movie', description: 'Earth\'s mightiest heroes must come together to stop Loki and his alien army from enslaving humanity.', release_year: 2012, maturity_rating: 'PG-13', duration: 143, poster_path: '/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg', backdrop_path: '/9BBTo63ANSmhC4e6r62OJFuK2GL.jpg', featured: false, genres: ['action', 'adventure', 'sci-fi'] },
	{ name: 'Black Panther', type: 'movie', description: 'T\'Challa returns home to Wakanda to take his rightful place as king but faces a powerful adversary.', release_year: 2018, maturity_rating: 'PG-13', duration: 134, poster_path: '/uxzzxijgPIY7slzFvMotPv8wjKA.jpg', backdrop_path: '/6ELJEzQJ3Y45HczvreC3dg0GV5R.jpg', featured: false, genres: ['action', 'adventure', 'sci-fi'] },
	{ name: 'Spider-Man: No Way Home', type: 'movie', description: 'Peter Parker seeks help from Doctor Strange when his identity is revealed, accidentally opening the multiverse.', release_year: 2021, maturity_rating: 'PG-13', duration: 148, poster_path: '/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg', backdrop_path: '/14QbnygCuTO0vl7CAFmPf1fgZfV.jpg', featured: false, genres: ['action', 'adventure', 'sci-fi'] },
	{ name: 'Oppenheimer', type: 'movie', description: 'The story of J. Robert Oppenheimer\'s role in the development of the atomic bomb during World War II.', release_year: 2023, maturity_rating: 'R', duration: 180, poster_path: '/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg', backdrop_path: '/nb3xI8XI3w4pMVZ38VijbsyBqP4.jpg', featured: true, genres: ['drama', 'thriller'] },
	{ name: 'Barbie', type: 'movie', description: 'Barbie and Ken leave Barbieland and discover the joys and perils of living in the real world.', release_year: 2023, maturity_rating: 'PG-13', duration: 114, poster_path: '/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg', backdrop_path: '/nHf61UzkfFno5X1ofIhugCPus2R.jpg', featured: false, genres: ['comedy', 'adventure', 'fantasy'] },
	{ name: 'Dune', type: 'movie', description: 'Paul Atreides unites with the Fremen on Arrakis as he embarks on a spiritual and political journey.', release_year: 2021, maturity_rating: 'PG-13', duration: 155, poster_path: '/d5NXSklXo0qyIYkgV94XAgMIckC.jpg', backdrop_path: '/jYEW5xZkZk2WTrdbMGAPFuBqbDc.jpg', featured: false, genres: ['sci-fi', 'adventure', 'drama'] },
	{ name: 'Dune: Part Two', type: 'movie', description: 'Paul Atreides unites with the Fremen to wage war against House Harkonnen.', release_year: 2024, maturity_rating: 'PG-13', duration: 166, poster_path: '/8b8R8l88Qje9dn9OE8PY05Nez7.jpg', backdrop_path: '/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg', featured: true, genres: ['sci-fi', 'adventure', 'action'] },
	{ name: 'John Wick', type: 'movie', description: 'An ex-hitman comes out of retirement to track down the gangsters that killed his dog.', release_year: 2014, maturity_rating: 'R', duration: 101, poster_path: '/fZPSd91yGE9fCcCe6OoQr6E3Bev.jpg', backdrop_path: '/umC04Cozevu8nn3JTDQQ3ImSCAP.jpg', featured: false, genres: ['action', 'thriller'] },
	{ name: 'Top Gun: Maverick', type: 'movie', description: 'After thirty years, Maverick is still pushing the envelope as a top naval aviator.', release_year: 2022, maturity_rating: 'PG-13', duration: 130, poster_path: '/62HCnUTziyWQb9QFpej5BXWgByA.jpg', backdrop_path: '/AaV1YIdWKRfOGbK5PnMNkjfCskV.jpg', featured: false, genres: ['action', 'drama'] },
	{ name: 'Everything Everywhere All at Once', type: 'movie', description: 'A middle-aged Chinese immigrant is swept up in an insane adventure exploring other universes.', release_year: 2022, maturity_rating: 'R', duration: 139, poster_path: '/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg', backdrop_path: '/fOy2Jurz9k6RnJnMUMRDAgBwru2.jpg', featured: false, genres: ['action', 'adventure', 'sci-fi'] },
	{ name: 'The Batman', type: 'movie', description: 'When a sadistic serial killer begins murdering key political figures in Gotham, Batman investigates.', release_year: 2022, maturity_rating: 'PG-13', duration: 176, poster_path: '/74xTEgt7R36Fpooo50r9T25onhq.jpg', backdrop_path: '/b0PlSFdDwbyFAJlME0vIhGKXaiQ.jpg', featured: false, genres: ['action', 'crime', 'mystery'] },
	{ name: 'The Departed', type: 'movie', description: 'An undercover cop and a mole in the police try to identify each other while infiltrating an Irish gang.', release_year: 2006, maturity_rating: 'R', duration: 151, poster_path: '/nT97ifVT2J1yMQmeq20Dqv60bGS.jpg', backdrop_path: '/8LnSJX2Nkdzsj6uLzHJRvB5ZjkF.jpg', featured: false, genres: ['crime', 'thriller', 'drama'] },
	{ name: 'Whiplash', type: 'movie', description: 'A promising young drummer enrolls at a music conservatory where his dreams are mentored by a tyrannical instructor.', release_year: 2014, maturity_rating: 'R', duration: 106, poster_path: '/oPxnRhyAEMIxPojRCIPBVNsFBdy.jpg', backdrop_path: '/fRGxZuo7jJUWQsVg9PREb98Aclp.jpg', featured: false, genres: ['drama', 'musical'] },
	{ name: 'Get Out', type: 'movie', description: 'A young African-American visits his white girlfriend\'s parents for the weekend, where things take a sinister turn.', release_year: 2017, maturity_rating: 'R', duration: 104, poster_path: '/qePFKPVlm6XHfnKxas0t5VmQECw.jpg', backdrop_path: '/mVr0UiqkTx4GG0VHgjdBKTHE5hz.jpg', featured: false, genres: ['horror', 'mystery', 'thriller'] },
	{ name: 'La La Land', type: 'movie', description: 'While navigating their careers in Los Angeles, a pianist and an actress fall in love.', release_year: 2016, maturity_rating: 'PG-13', duration: 128, poster_path: '/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg', backdrop_path: '/cEjCEUMhGEeRMavhYFMB6JFHans.jpg', featured: false, genres: ['romance', 'drama', 'musical'] },
	{ name: 'The Grand Budapest Hotel', type: 'movie', description: 'A writer encounters the owner of an aging high-class hotel, who tells him of his early years as a lobby boy.', release_year: 2014, maturity_rating: 'R', duration: 99, poster_path: '/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg', backdrop_path: '/mTGalYf5xP4V57bVBqJGpITR46T.jpg', featured: false, genres: ['comedy', 'adventure', 'crime'] },
	{ name: 'Mad Max: Fury Road', type: 'movie', description: 'In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search of her homeland.', release_year: 2015, maturity_rating: 'R', duration: 120, poster_path: '/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg', backdrop_path: '/nlCHUWjY9XWbuEUQauCBgnY8ymF.jpg', featured: false, genres: ['action', 'adventure', 'sci-fi'] },
	{ name: 'Joker', type: 'movie', description: 'A mentally troubled comedian in Gotham City embarks on a downward spiral leading to villainy.', release_year: 2019, maturity_rating: 'R', duration: 122, poster_path: '/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg', backdrop_path: '/n6bUvigpRFqSwmPp1m2YMDm2A0Q.jpg', featured: false, genres: ['crime', 'drama', 'thriller'] },
	{ name: 'Knives Out', type: 'movie', description: 'A detective investigates the death of the patriarch of an eccentric, combative family.', release_year: 2019, maturity_rating: 'PG-13', duration: 130, poster_path: '/pThyQovXQrw2m0s9x82twj48Jq4.jpg', backdrop_path: '/4HWAQu28e2yaWrtupFPGFkdNU7V.jpg', featured: false, genres: ['mystery', 'comedy', 'crime'] },
	{ name: 'Soul', type: 'movie', description: 'A musician transported out of his body must find his way back with the help of an infant soul.', release_year: 2020, maturity_rating: 'PG', duration: 100, poster_path: '/hm58Jw4Lw8OIeECIq5qyPYhAeRJ.jpg', backdrop_path: '/kf456ZqeC45XTvo6W9pW5clYKfQ.jpg', featured: false, genres: ['animation', 'family', 'comedy'] },
	{ name: 'Coco', type: 'movie', description: 'Aspiring musician Miguel enters the stunning Land of the Dead to unlock the real story behind his family.', release_year: 2017, maturity_rating: 'PG', duration: 105, poster_path: '/gGEsBPAijhVUFoiNpgZXqRVWJt2.jpg', backdrop_path: '/askg3SMvhqEl4OL52YuvdtY40Yb.jpg', featured: false, genres: ['animation', 'family', 'musical'] },
	{ name: 'Inside Out', type: 'movie', description: 'After Riley is uprooted and moved to San Francisco, her emotions conflict on how to navigate the new city.', release_year: 2015, maturity_rating: 'PG', duration: 95, poster_path: '/2H1TmgdfNtsKlU9jKdeNyYL5y8T.jpg', backdrop_path: '/j29ekbcLpBvxnGk6LjqkE01wTZA.jpg', featured: false, genres: ['animation', 'family', 'comedy'] },
	{ name: 'The Social Network', type: 'movie', description: 'The story of the founding of Facebook and the resulting lawsuits.', release_year: 2010, maturity_rating: 'PG-13', duration: 120, poster_path: '/n0ybibhJtQ5icDqTp8eRytcIHJx.jpg', backdrop_path: '/gqQEBjZMBfEOdKNvtaB5TJQ0Fas.jpg', featured: false, genres: ['drama'] },
	{ name: 'Arrival', type: 'movie', description: 'A linguist works with the military to communicate with alien lifeforms after mysterious spacecraft appear.', release_year: 2016, maturity_rating: 'PG-13', duration: 116, poster_path: '/x2FJsf1ElAgr63Y3LNxZq03ep2.jpg', backdrop_path: '/yIZ1xendBh7cEaGqdQwwlMYPKGI.jpg', featured: false, genres: ['sci-fi', 'drama', 'mystery'] },
	{ name: 'Blade Runner 2049', type: 'movie', description: 'Young Blade Runner K discovers a long-buried secret that leads him to track down former Blade Runner Rick Deckard.', release_year: 2017, maturity_rating: 'R', duration: 164, poster_path: '/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg', backdrop_path: '/ilRyazdMJwN05exqhwK4tMKBYZs.jpg', featured: false, genres: ['sci-fi', 'thriller', 'drama'] },
	{ name: 'The Prestige', type: 'movie', description: 'Two rival magicians in Victorian London engage in a bitter battle for supremacy.', release_year: 2006, maturity_rating: 'PG-13', duration: 130, poster_path: '/tRNlZbgNCNOpLpbPEz5L8G8A0JN.jpg', backdrop_path: '/wfJkp2LbXd3RGH3oT7SRbMKkQ2F.jpg', featured: false, genres: ['mystery', 'thriller', 'drama'] },
	{ name: 'Spirited Away', type: 'movie', description: 'A sullen 10-year-old wanders into a world ruled by gods, witches and spirits during her family\'s move.', release_year: 2001, maturity_rating: 'PG', duration: 125, poster_path: '/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg', backdrop_path: '/Ab8mkHmkYADjU7wQiOkia9BzGvS.jpg', featured: false, genres: ['animation', 'family', 'fantasy'] },
	{ name: 'No Country for Old Men', type: 'movie', description: 'A hunter stumbles upon a drug deal gone wrong and a suitcase of money, setting off a violent chain of events.', release_year: 2007, maturity_rating: 'R', duration: 122, poster_path: '/bj1v6YKF8yHqA489VFfnQvOJpnc.jpg', backdrop_path: '/kKMOMxaGKhIhxNIMKh2USmFNFNm.jpg', featured: false, genres: ['crime', 'thriller', 'drama'] },
	{ name: 'The Wolf of Wall Street', type: 'movie', description: 'Based on the true story of Jordan Belfort\'s rise and fall as a wealthy stock-broker.', release_year: 2013, maturity_rating: 'R', duration: 180, poster_path: '/34m2tygAYBGqA9MXKhRDtzYd4MR.jpg', backdrop_path: '/8IBTGP8vFQEFNJJMaCEb9agIJVG.jpg', featured: false, genres: ['crime', 'comedy', 'drama'] },
	{ name: 'Dunkirk', type: 'movie', description: 'Allied soldiers from Belgium, the British Empire, and France are evacuated during a fierce WWII battle.', release_year: 2017, maturity_rating: 'PG-13', duration: 106, poster_path: '/ebSnODDg9lbsMIaWg2uAbjn7TO5.jpg', backdrop_path: '/tUX0TxFyAlGnqnKt0qvPe6JUKxz.jpg', featured: false, genres: ['action', 'drama', 'thriller'] },
	{ name: 'The Truman Show', type: 'movie', description: 'An insurance salesman discovers his whole life is actually a reality TV show.', release_year: 1998, maturity_rating: 'PG', duration: 103, poster_path: '/vuza0WqY239yBXOadKlGwJsZJFE.jpg', backdrop_path: '/aZiuM5IIJwFjEi3U36dLrFGhdPe.jpg', featured: false, genres: ['comedy', 'drama'] },
	{ name: 'Shutter Island', type: 'movie', description: 'A U.S. Marshal investigates the disappearance of a patient from a hospital for the criminally insane.', release_year: 2010, maturity_rating: 'R', duration: 138, poster_path: '/kve20tXMHZPLhRiIsMWGfBd3Mfl.jpg', backdrop_path: '/jHJBfOBqH1oHDJbZ3mMpFSFXPmb.jpg', featured: false, genres: ['mystery', 'thriller'] },
	{ name: 'Gone Girl', type: 'movie', description: 'With his wife\'s disappearance, a man sees the spotlight turned on him when it\'s suspected he may not be innocent.', release_year: 2014, maturity_rating: 'R', duration: 149, poster_path: '/lv5xShBIDPe7m4J3CVPaSYB7eEi.jpg', backdrop_path: '/wVFUBiRjhLBGVbBWl1dJLMfb0Ne.jpg', featured: false, genres: ['mystery', 'thriller', 'drama'] },
	{ name: 'The Silence of the Lambs', type: 'movie', description: 'A young FBI cadet must receive the help of an incarcerated cannibal killer to catch another serial killer.', release_year: 1991, maturity_rating: 'R', duration: 118, poster_path: '/uS9m8OBk1RVFDUGEeT37DOsha9R.jpg', backdrop_path: '/mfwq2nMBzArzQ7Y9RKE8SKeeTkg.jpg', featured: false, genres: ['crime', 'thriller', 'horror'] },
	{ name: 'Se7en', type: 'movie', description: 'Two detectives hunt a serial killer who uses the seven deadly sins as his motives.', release_year: 1995, maturity_rating: 'R', duration: 127, poster_path: '/6yoghtyTpznpBik8EngEmJskVUO.jpg', backdrop_path: '/jMBpJFRtc7xAEi9ZJ1saEhG9I2.jpg', featured: false, genres: ['crime', 'mystery', 'thriller'] },
	{ name: 'Prisoners', type: 'movie', description: 'When his daughter goes missing, a father takes matters into his own hands as the police pursue multiple leads.', release_year: 2013, maturity_rating: 'R', duration: 153, poster_path: '/uhOtwAegaUbPA56mphkmwDE5olP.jpg', backdrop_path: '/wsxGWF6oYVrCIVeQCPANnmPqWjE.jpg', featured: false, genres: ['crime', 'mystery', 'thriller'] },
	{ name: 'Sicario', type: 'movie', description: 'An FBI agent is enlisted by a government task force to aid in the escalating war against drugs at the border.', release_year: 2015, maturity_rating: 'R', duration: 121, poster_path: '/z9bk09zlEMivuG5pQiMPUFMkyFV.jpg', backdrop_path: '/3C0lbLTqGMfxsgV3g7MZrLwFy0x.jpg', featured: false, genres: ['action', 'crime', 'thriller'] },
	{ name: 'The Revenant', type: 'movie', description: 'A frontiersman fights for survival after being mauled by a bear and left for dead.', release_year: 2015, maturity_rating: 'R', duration: 156, poster_path: '/ji3ecJphATlKIHawMKpVBERqBqU.jpg', backdrop_path: '/oMGt8YCM3C97cJgZWbIEVQCW0Mu.jpg', featured: false, genres: ['adventure', 'drama', 'thriller'] },
	{ name: 'Moonlight', type: 'movie', description: 'A young man grapples with his identity and sexuality while growing up in Miami.', release_year: 2016, maturity_rating: 'R', duration: 111, poster_path: '/4911T5FbJ9eD2Faz5Z8cT3SUhU3.jpg', backdrop_path: '/5LBC9x8YnV8gR44gKGKCpTjKP6A.jpg', featured: false, genres: ['drama'] },
	{ name: 'Poor Things', type: 'movie', description: 'The incredible tale of a young woman brought back to life by a brilliant but unorthodox scientist.', release_year: 2023, maturity_rating: 'R', duration: 141, poster_path: '/kCGlIMHnOm8JPXq3rXM6c5wMxcT.jpg', backdrop_path: '/bQS43HSLZzMjZkcHJz4fGc7fNdz.jpg', featured: false, genres: ['comedy', 'drama', 'sci-fi'] },
	{ name: 'Past Lives', type: 'movie', description: 'Two deeply connected childhood friends are wrest apart after one\'s family emigrates from South Korea.', release_year: 2023, maturity_rating: 'PG-13', duration: 105, poster_path: '/k3waqVXSnvCEWpiTAUOBLBkIHKE.jpg', backdrop_path: '/iUt89sSzEsVCWDDLUG5kMjKPc6j.jpg', featured: false, genres: ['romance', 'drama'] },
	{ name: 'Saltburn', type: 'movie', description: 'A student at Oxford finds himself drawn into the world of a charming and aristocratic classmate.', release_year: 2023, maturity_rating: 'R', duration: 131, poster_path: '/qjhahNLSZ705B5JP92YMEYPOcPz.jpg', backdrop_path: '/jq8FYdiKFdBMXpWp1jLxqhPjn2b.jpg', featured: false, genres: ['thriller', 'drama', 'comedy'] },
	{ name: 'The Killer', type: 'movie', description: 'After a fateful near-miss, an assassin battles his employers and a creeping existential crisis.', release_year: 2023, maturity_rating: 'R', duration: 118, poster_path: '/e7Jvsiy0mkHMj5SmaEV4VKqpNHR.jpg', backdrop_path: '/mSH2tW5EqOFlVTj8M2AeGokJSJa.jpg', featured: false, genres: ['action', 'thriller'] },
	{ name: 'Migration', type: 'movie', description: 'A family of ducks tries to convince their overprotective father to go on the vacation of a lifetime.', release_year: 2023, maturity_rating: 'PG', duration: 83, poster_path: '/ldfCF9RhR40mppkzmftBaL7pGBV.jpg', backdrop_path: '/qJqZszEhXGxqt45drNiIkLJLWmZ.jpg', featured: false, genres: ['animation', 'family', 'comedy'] },
	{ name: 'Avatar: The Way of Water', type: 'movie', description: 'Jake Sully lives with his newfound family on Pandora. When a familiar threat returns, he must fight.', release_year: 2022, maturity_rating: 'PG-13', duration: 192, poster_path: '/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg', backdrop_path: '/s16H6tpK2utvwDtzZ8Qy4qm5Emw.jpg', featured: false, genres: ['sci-fi', 'adventure', 'action'] },
	{ name: 'Killers of the Flower Moon', type: 'movie', description: 'Members of the Osage tribe are murdered under mysterious circumstances in the 1920s.', release_year: 2023, maturity_rating: 'R', duration: 206, poster_path: '/dB6Krk806zeqd0YNp2ngQ9zXteH.jpg', backdrop_path: '/1X7vow16X7CnCoexXh4H4F2yDJv.jpg', featured: false, genres: ['crime', 'drama', 'mystery'] },
	{ name: '1917', type: 'movie', description: 'Two British soldiers must deliver a message deep in enemy territory during World War I.', release_year: 2019, maturity_rating: 'R', duration: 119, poster_path: '/iZf0KyrE25z1sage4SYFLCCrMi9.jpg', backdrop_path: '/2WgieNR1tGHlpJUsolbVzbUbE1O.jpg', featured: false, genres: ['action', 'drama'] },
	{ name: 'Tenet', type: 'movie', description: 'A CIA operative journeys through international espionage on a mission to prevent World War III.', release_year: 2020, maturity_rating: 'PG-13', duration: 150, poster_path: '/k68nPLbIST6NP96JmTxmZijEvCA.jpg', backdrop_path: '/628Dep6AxEtDxjZoGP78TsOxYbK.jpg', featured: false, genres: ['action', 'sci-fi', 'thriller'] },
	{ name: 'Memento', type: 'movie', description: 'A man with short-term memory loss attempts to track down his wife\'s murderer using notes and tattoos.', release_year: 2000, maturity_rating: 'R', duration: 113, poster_path: '/yuNs09hvpHVU1cBGV40KYVnmFgk.jpg', backdrop_path: '/vr6CW29gu0SSjZ4WFQK4NsIjANH.jpg', featured: false, genres: ['mystery', 'thriller'] },
	{ name: 'There Will Be Blood', type: 'movie', description: 'A story of family, religion, hatred, oil, and madness, focusing on a turn-of-the-century prospector.', release_year: 2007, maturity_rating: 'R', duration: 158, poster_path: '/fa0RDkAlCec0STeMNAhPaF89q6U.jpg', backdrop_path: '/s73yVjKq7qCSlHHPJjSznoWYhkH.jpg', featured: false, genres: ['drama'] },
	{ name: 'Your Name', type: 'movie', description: 'Two strangers find themselves linked in a bizarre way across time and space.', release_year: 2016, maturity_rating: 'PG', duration: 106, poster_path: '/q719jXXEzOoYaps6babgKnONONX.jpg', backdrop_path: '/dIWwZW7dJJtqC6CgWzYkNVKIUm2.jpg', featured: false, genres: ['animation', 'romance', 'drama'] },
	{ name: 'Wonka', type: 'movie', description: 'The story of how young Willy Wonka became the world\'s greatest chocolate-maker.', release_year: 2023, maturity_rating: 'PG', duration: 116, poster_path: '/qhb1qOilapbapxWQn9jtRCMwXJF.jpg', backdrop_path: '/yOm993lsJyPmBodlYjgpPwBjXP9.jpg', featured: false, genres: ['family', 'comedy', 'fantasy'] },
	{ name: 'Anyone But You', type: 'movie', description: 'After an amazing first date, Bea and Ben\'s attraction turns ice cold — until a destination wedding.', release_year: 2023, maturity_rating: 'R', duration: 103, poster_path: '/lurEK87kukWNaHd0zYnsi3yzJrs.jpg', backdrop_path: '/nTPFkLUARmo1bYHfkfdNpRKgEOs.jpg', featured: false, genres: ['romance', 'comedy'] },

	// ---- TV SERIES (30) ----
	{ name: 'Breaking Bad', type: 'series', description: 'A chemistry teacher diagnosed with cancer turns to manufacturing methamphetamine.', release_year: 2008, maturity_rating: 'TV-MA', duration: 49, poster_path: '/ggFHVNu6YYI5L9pCfOacjizRGt.jpg', backdrop_path: '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg', featured: false, genres: ['crime', 'drama', 'thriller'], seasons: 5 },
	{ name: 'Stranger Things', type: 'series', description: 'When a young boy vanishes, a small town uncovers a mystery involving secret experiments and supernatural forces.', release_year: 2016, maturity_rating: 'TV-14', duration: 51, poster_path: '/49WJfeN0moxb9IPfGn8AIqMGskD.jpg', backdrop_path: '/56v2KjBlYj4bSLRnOaQ4IjcPIe0.jpg', featured: false, genres: ['sci-fi', 'horror', 'drama'], seasons: 4 },
	{ name: 'Game of Thrones', type: 'series', description: 'Nine noble families fight for control over Westeros while a forgotten race returns.', release_year: 2011, maturity_rating: 'TV-MA', duration: 57, poster_path: '/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg', backdrop_path: '/suopoADq0k8YZr4dQXcU6pToj6s.jpg', featured: false, genres: ['fantasy', 'drama', 'adventure'], seasons: 8 },
	{ name: 'The Office', type: 'series', description: 'A mockumentary on typical office workers where ego clashes become a backdrop for comedy.', release_year: 2005, maturity_rating: 'TV-14', duration: 22, poster_path: '/qWnJzyZhyy74gjpSjIXWmuk0ifX.jpg', backdrop_path: '/mLYSqMcdhwVOfATZpJHaKo84dGC.jpg', featured: false, genres: ['comedy'], seasons: 9 },
	{ name: 'Friends', type: 'series', description: 'Six twenty-somethings navigate life and love in Manhattan.', release_year: 1994, maturity_rating: 'TV-PG', duration: 22, poster_path: '/f496cm9enuEsZkSPzCwnTESEK5s.jpg', backdrop_path: '/l0qVZIpXtIo7km9u5Yqh0nKPOr5.jpg', featured: false, genres: ['comedy', 'romance'], seasons: 10 },
	{ name: 'The Crown', type: 'series', description: 'Follows the political rivalries and romance of Queen Elizabeth II\'s reign.', release_year: 2016, maturity_rating: 'TV-MA', duration: 58, poster_path: '/1M876KPjulVwppEpldhdc8V4o68.jpg', backdrop_path: '/pd5mSmRDgzNHZtxeULi0rxXvP3x.jpg', featured: false, genres: ['drama'], seasons: 6 },
	{ name: 'Wednesday', type: 'series', description: 'Wednesday Addams attempts to master her psychic ability and solve a mystery at Nevermore Academy.', release_year: 2022, maturity_rating: 'TV-14', duration: 46, poster_path: '/9PFonBhy4cQy7Jz20NpMygczOkv.jpg', backdrop_path: '/iHSwvRVsNBCngRjjDOuSBz1dPAz.jpg', featured: false, genres: ['comedy', 'mystery', 'fantasy'], seasons: 1 },
	{ name: 'Squid Game', type: 'series', description: 'Cash-strapped players accept an invitation to compete in children\'s games for a deadly prize.', release_year: 2021, maturity_rating: 'TV-MA', duration: 54, poster_path: '/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg', backdrop_path: '/oaGvjB0DvdhXhOAuADfHb261ZHa.jpg', featured: false, genres: ['thriller', 'drama', 'mystery'], seasons: 2 },
	{ name: 'The Bear', type: 'series', description: 'A young chef from the fine dining world returns to run his family\'s sandwich shop.', release_year: 2022, maturity_rating: 'TV-MA', duration: 30, poster_path: '/sHFlSuXviMavSBygOB5RRRJnPIx.jpg', backdrop_path: '/djFRdePsY0FjZ8JX1PwFMzgXcAd.jpg', featured: false, genres: ['drama', 'comedy'], seasons: 3 },
	{ name: 'Succession', type: 'series', description: 'The Roy family controls the biggest media company in the world. Everything changes when their father steps down.', release_year: 2018, maturity_rating: 'TV-MA', duration: 60, poster_path: '/7HW47XbkNQ5fiwQFYGWdw9gs7LF.jpg', backdrop_path: '/wEUmkWpFMsat0mDBcbsQajjxfaG.jpg', featured: false, genres: ['drama'], seasons: 4 },
	{ name: 'The Last of Us', type: 'series', description: 'Joel and Ellie must survive in a post-pandemic America full of danger and moral complexity.', release_year: 2023, maturity_rating: 'TV-MA', duration: 55, poster_path: '/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg', backdrop_path: '/uDgy6hyPd82kOHh6I95FLtLnj6p.jpg', featured: false, genres: ['drama', 'action', 'adventure'], seasons: 2 },
	{ name: 'House of the Dragon', type: 'series', description: 'The Targaryen civil war unfolds in this Game of Thrones prequel.', release_year: 2022, maturity_rating: 'TV-MA', duration: 62, poster_path: '/z2yahl2uefxDCl0nogcRBstwruJ.jpg', backdrop_path: '/etj8E2o0Bud0HkONVQPjyCkIvpv.jpg', featured: false, genres: ['fantasy', 'drama', 'action'], seasons: 2 },
	{ name: 'Ted Lasso', type: 'series', description: 'American football coach Ted Lasso heads to London to manage a struggling English football club.', release_year: 2020, maturity_rating: 'TV-MA', duration: 30, poster_path: '/5fhZdwP1DVJ0FyVH5TWMhVECAKj.jpg', backdrop_path: '/3fD0fKJwn7ALpjhwQNynfgnCkty.jpg', featured: false, genres: ['comedy', 'drama'], seasons: 3 },
	{ name: 'The Mandalorian', type: 'series', description: 'A lone bounty hunter travels the outer reaches of the galaxy, far from the New Republic.', release_year: 2019, maturity_rating: 'TV-14', duration: 35, poster_path: '/eU1i6eHXlzMOlEq0ku1Rzq7Y4wA.jpg', backdrop_path: '/9ijMGlJKqcslswWUzTEwScm82Gs.jpg', featured: false, genres: ['sci-fi', 'adventure', 'action'], seasons: 3 },
	{ name: 'The Witcher', type: 'series', description: 'Geralt of Rivia, a solitary monster hunter, struggles to find his place in a wicked world.', release_year: 2019, maturity_rating: 'TV-MA', duration: 60, poster_path: '/7vjaCdMw15FEbXyLQTVa04URsPm.jpg', backdrop_path: '/jBJWaqoSCiARWtfV0GlqHrcdiJq.jpg', featured: false, genres: ['fantasy', 'action', 'adventure'], seasons: 3 },
	{ name: 'Peaky Blinders', type: 'series', description: 'A gangster family epic set in 1900s England, centering on a razor blade gang.', release_year: 2013, maturity_rating: 'TV-MA', duration: 60, poster_path: '/vUUqzWa2LnHIVqkaKVlVGkVcZIW.jpg', backdrop_path: '/wiE9doxiLwq3WCGPisrkjJCtvkb.jpg', featured: false, genres: ['crime', 'drama'], seasons: 6 },
	{ name: 'Money Heist', type: 'series', description: 'An unusual group of robbers attempt to carry out the most perfect robbery in Spanish history.', release_year: 2017, maturity_rating: 'TV-MA', duration: 50, poster_path: '/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg', backdrop_path: '/xvzxqKSpjPGhZoEhGBvjMbIWPVR.jpg', featured: false, genres: ['crime', 'thriller', 'action'], seasons: 5 },
	{ name: 'Dark', type: 'series', description: 'A family saga with a supernatural twist set in a German town where children disappear.', release_year: 2017, maturity_rating: 'TV-MA', duration: 51, poster_path: '/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg', backdrop_path: '/3lBDg3i6nn5R2NKFCJ6oKyUo2N5.jpg', featured: false, genres: ['sci-fi', 'mystery', 'thriller'], seasons: 3 },
	{ name: 'Ozark', type: 'series', description: 'A financial adviser must launder money in the Ozarks to appease a drug boss.', release_year: 2017, maturity_rating: 'TV-MA', duration: 60, poster_path: '/pCGyNewGD7TmEDaEaKJCSEBPGtT.jpg', backdrop_path: '/wDlGp5kqHkuAlwWH2mFnYJYxFME.jpg', featured: false, genres: ['crime', 'drama', 'thriller'], seasons: 4 },
	{ name: 'The Boys', type: 'series', description: 'A group of vigilantes set out to take down corrupt superheroes who abuse their powers.', release_year: 2019, maturity_rating: 'TV-MA', duration: 60, poster_path: '/stTEycfG9928HYGEISBFaG1ngjM.jpg', backdrop_path: '/gFZriCkpJYsApPZEF3jhxL4yLzG.jpg', featured: false, genres: ['action', 'sci-fi', 'comedy'], seasons: 4 },
	{ name: 'Arcane', type: 'series', description: 'Set in Piltover and Zaun, the story follows the origins of two League of Legends champions.', release_year: 2021, maturity_rating: 'TV-14', duration: 42, poster_path: '/fqldf2t8ztc9aiwn3k6ML0q0pll.jpg', backdrop_path: '/rkB4LyZHo1NHKUvGENEhYEkPBJc.jpg', featured: false, genres: ['animation', 'action', 'adventure'], seasons: 2 },
	{ name: 'Black Mirror', type: 'series', description: 'An anthology exploring a twisted, high-tech multiverse where humanity\'s innovations collide with dark instincts.', release_year: 2011, maturity_rating: 'TV-MA', duration: 60, poster_path: '/5UaYsGZOFhjFDwQh6GuLjjA1WlF.jpg', backdrop_path: '/d3TaJzuqfpg3UwTMCGsll7tV7F4.jpg', featured: false, genres: ['sci-fi', 'thriller', 'drama'], seasons: 6 },
	{ name: 'Fleabag', type: 'series', description: 'A dry-witted woman has no filter as she navigates life and love in London.', release_year: 2016, maturity_rating: 'TV-MA', duration: 27, poster_path: '/27vEYjpmk1Kz7bB1osROiJwBHDD.jpg', backdrop_path: '/7ySCbpBRNXLfIFvG1MypKLlqL5p.jpg', featured: false, genres: ['comedy', 'drama'], seasons: 2 },
	{ name: 'Chernobyl', type: 'series', description: 'The 1986 Chernobyl nuclear power plant explosion becomes one of the worst man-made catastrophes.', release_year: 2019, maturity_rating: 'TV-MA', duration: 65, poster_path: '/hlLXt2tOPT6RRnjiUmoxyG1LTFi.jpg', backdrop_path: '/900tHlUYUkp7Ol04XFPeMCBEMnh.jpg', featured: false, genres: ['drama', 'thriller'], seasons: 1 },
	{ name: "The Queen's Gambit", type: 'series', description: 'Orphaned at nine, prodigious introvert Beth Harmon discovers and masters chess in 1960s USA.', release_year: 2020, maturity_rating: 'TV-MA', duration: 56, poster_path: '/zU0htwkhNvBQdVSIKB9s6hgVeFK.jpg', backdrop_path: '/34OGjFEbHj0E3lE2w0iTUVq0CBz.jpg', featured: false, genres: ['drama'], seasons: 1 },
	{ name: 'Severance', type: 'series', description: 'Mark leads a team whose memories have been surgically divided between work and personal lives.', release_year: 2022, maturity_rating: 'TV-MA', duration: 50, poster_path: '/pDfls3XBMUbyFn9rhsQfTCHiOhI.jpg', backdrop_path: '/zNaagWh6CLRD4sFSbzPJoJLj49M.jpg', featured: false, genres: ['sci-fi', 'thriller', 'mystery'], seasons: 2 },
	{ name: 'Shogun', type: 'series', description: 'In 1600 Japan, a collision of civilizations occurs when a European ship is found in a fishing village.', release_year: 2024, maturity_rating: 'TV-MA', duration: 62, poster_path: '/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg', backdrop_path: '/bJRJSiaFk6kWVTRPBeeIhAtU5oy.jpg', featured: false, genres: ['drama', 'adventure'], seasons: 1 },
	{ name: 'The White Lotus', type: 'series', description: 'The exploits of various guests and employees at an exclusive tropical resort.', release_year: 2021, maturity_rating: 'TV-MA', duration: 60, poster_path: '/cGwRlxLCkMamGQ2OBUHCM7Pjxhz.jpg', backdrop_path: '/k5UALlcBrsWkLnkVzMAIQveaasU.jpg', featured: false, genres: ['comedy', 'drama', 'mystery'], seasons: 2 },
	{ name: 'Narcos', type: 'series', description: 'A chronicled look at the criminal exploits of Colombian drug lord Pablo Escobar.', release_year: 2015, maturity_rating: 'TV-MA', duration: 49, poster_path: '/rTmal9fDbwh5F0waol2hq35U4ah.jpg', backdrop_path: '/eoGIIwAJzFGIkUETqCenBQgHJqp.jpg', featured: false, genres: ['crime', 'drama', 'thriller'], seasons: 3 },
];

interface CastData { name: string; photo_path: string; }

const CAST_CREW: CastData[] = [
	{ name: 'Morgan Freeman', photo_path: '/oIciQWr8VwKoR8TmAw1owaiZFyb.jpg' },
	{ name: 'Christian Bale', photo_path: '/qCpZn2e3dimwbryLnqxNcQpVMpZ.jpg' },
	{ name: 'Leonardo DiCaprio', photo_path: '/wo2hJpn04vbtmh0B9utCFGqo1kD.jpg' },
	{ name: 'Brad Pitt', photo_path: '/cckcYc2v0yh1tc9QjRelptcOBko.jpg' },
	{ name: 'Tom Hanks', photo_path: '/xndWFsBlClOJFRdhSt4NBwiPq2o.jpg' },
	{ name: 'Marlon Brando', photo_path: '/fuTEPMsBtV1zE98ujCONbKR2DNX.jpg' },
	{ name: 'Russell Crowe', photo_path: '/uxIb6mAHsMMskQWi0jLBcPFwODg.jpg' },
	{ name: 'Robert Downey Jr.', photo_path: '/im9SAqJPZKEbVZGmjXuLI4O7RvM.jpg' },
	{ name: 'Chadwick Boseman', photo_path: '/nL5E5rWzHl6eSsqsGFMax6MHCer.jpg' },
	{ name: 'Timothee Chalamet', photo_path: '/BE2sdjpgsa2rNTFa66f7upkaOP.jpg' },
	{ name: 'Cillian Murphy', photo_path: '/dm6V24JJJVKB7UWez2yAkBX5cEG.jpg' },
	{ name: 'Margot Robbie', photo_path: '/euDPyqLnuwaWMHR6JN0w2UiPSJD.jpg' },
	{ name: 'Ryan Gosling', photo_path: '/lyUyVARQKhGxaxy0FbPJCQRpiaW.jpg' },
	{ name: 'Keanu Reeves', photo_path: '/4D0PpNI0kmP58hgrwGC3wCjxhnm.jpg' },
	{ name: 'Tom Cruise', photo_path: '/8qBylBsQf4llkGrWR3qAsOtOU8O.jpg' },
	{ name: 'Michelle Yeoh', photo_path: '/6bBUwm8T4u3ZBjQoVKQXIpELRaO.jpg' },
	{ name: 'Robert Pattinson', photo_path: '/5LJVvcSjL6GS5ePEvghT0Q3FYb2.jpg' },
	{ name: 'Bryan Cranston', photo_path: '/7Jahy5LZX2Fo8fGJltMreAI49Bf.jpg' },
	{ name: 'Millie Bobby Brown', photo_path: '/3bkjxM2luTPKaSSg9fDE8GoPyO3.jpg' },
	{ name: 'Pedro Pascal', photo_path: '/9VYK7oxcqhjd5LAH6ZFJ3XzOlID.jpg' },
	{ name: 'Emilia Clarke', photo_path: '/j7d083zIMwINbScoKfCqxtbSjRr.jpg' },
	{ name: 'Steve Carell', photo_path: '/dzJtsLspH5Bf8Tvw7OQC47ETNfJ.jpg' },
	{ name: 'Jennifer Aniston', photo_path: '/mBJSBygjqdj2ZwNf7gnhFLHwv1n.jpg' },
	{ name: 'Zendaya', photo_path: '/tylFW3WIaL3oLxhf6JPJQ1tJ0kX.jpg' },
	{ name: 'Kit Harington', photo_path: '/4MqUjb1SYrzHmFSyGiXnqPTkMTp.jpg' },
	{ name: 'Jason Sudeikis', photo_path: '/1CTlCZLuEjBYMcX3gMb0gqHxYsP.jpg' },
	{ name: 'Henry Cavill', photo_path: '/tJn9GJjzs6hmP9Ip0mz6EG3f0QD.jpg' },
	{ name: 'Song Kang-ho', photo_path: '/tVTU5s04WW0e8OTnHaFB3D9a4Ky.jpg' },
	{ name: 'Jenna Ortega', photo_path: '/q1NRzyZQlYkjXjhZtdXl5TZUDCT.jpg' },
	{ name: 'Jeremy Allen White', photo_path: '/7sGGJVP7QXFnOmOGJB2fbaXAqNf.jpg' },
	{ name: 'Emma Stone', photo_path: '/2hwXbPW2ffnXUe1Um8JQHQ4U9TE.jpg' },
	{ name: 'Joaquin Phoenix', photo_path: '/ls0Pl2Aol1HZU1Wlz5YLN1bORj0.jpg' },
	{ name: 'Daniel Craig', photo_path: '/iFerDgAaUQftGE3TnMPpRiiPYVu.jpg' },
	{ name: 'Ana de Armas', photo_path: '/14uxt0jH28J9Mvv0CUb66A8dB15.jpg' },
	{ name: 'Florence Pugh', photo_path: '/6fRJnpmH7NJyrYWbinKMxYxPwEo.jpg' },
	{ name: 'Oscar Isaac', photo_path: '/dW5U5yrIIPmMjRThR9KT2xH6nTz.jpg' },
	{ name: 'Anya Taylor-Joy', photo_path: '/tgBpYJET35WjqJSaTtA7dHuMX6v.jpg' },
	{ name: 'Hiroyuki Sanada', photo_path: '/ygb0hqbvz7cSdJkuseHGRRpjxPD.jpg' },
	{ name: 'Adam Scott', photo_path: '/3gulG94oIQBwz8GkPBJd9O85sPl.jpg' },
	{ name: 'Anna Sawai', photo_path: '/9z8JPMZ5lkZBEt8cSepIu8DPIw2.jpg' },
	{ name: 'Phoebe Waller-Bridge', photo_path: '/g6N7F8lXJpF5ypqmEP2h0uPFGG4.jpg' },
	{ name: 'Stellan Skarsgard', photo_path: '/x72f43IOKnJFHjvCgfamx4hztkI.jpg' },
	{ name: 'Matt Smith', photo_path: '/dK2fTdH7P7zqPRx2UDqwiVa0njE.jpg' },
	{ name: 'Steven Yeun', photo_path: '/iAr1JCTMXyT98dFPFZmCvGa3Poe.jpg' },
	{ name: 'Barry Keoghan', photo_path: '/lNMRFt1nBqPNhNXJSh90G7v4H86.jpg' },
];

// ============================================================
// HELPERS
// ============================================================

function randomInt(min: number, max: number): number {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function deleteAllRecords(col: string) {
	try {
		const records = await pb.collection(col).getFullList({ batch: 200 });
		for (const r of records) {
			await pb.collection(col).delete(r.id);
		}
		console.log(`  Cleared ${records.length} from ${col}`);
	} catch (e: any) {
		if (e.status !== 404) console.log(`  Skip ${col}: ${e.message}`);
	}
}

// ============================================================
// CLEAR & SEED
// ============================================================

async function clear() {
	console.log('\nClearing all data...\n');
	for (const col of [
		'search_history', 'notifications', 'ratings', 'watch_history', 'watchlist',
		'title_cast', 'title_genres', 'episodes', 'seasons', 'cast_crew', 'titles', 'genres', 'profiles',
	]) {
		await deleteAllRecords(col);
	}
	try {
		const users = await pb.collection('users').getFullList();
		for (const u of users) await pb.collection('users').delete(u.id);
		console.log(`  Cleared ${users.length} users`);
	} catch { /* no users */ }
	console.log('\nDone clearing.\n');
}

async function seed() {
	console.log('\nSeeding database...\n');

	// 1. Genres
	console.log('Genres...');
	const genreMap: Record<string, string> = {};
	for (const g of GENRES) {
		const r = await pb.collection('genres').create(g);
		genreMap[g.slug] = r.id;
	}
	console.log(`  ${GENRES.length} genres`);

	// 2. Titles
	console.log('Titles...');
	const titleIds: string[] = [];
	for (const t of TITLES) {
		const r = await pb.collection('titles').create({
			name: t.name,
			type: t.type,
			description: t.description,
			release_year: t.release_year,
			maturity_rating: t.maturity_rating,
			duration: t.duration,
			poster_url: `${TMDB}/w500${t.poster_path}`,
			backdrop_url: `${TMDB}/original${t.backdrop_path}`,
			featured: t.featured,
			trending_score: randomInt(0, 100),
		});
		titleIds.push(r.id);
	}
	console.log(`  ${TITLES.length} titles`);

	// 3. Title-Genre junctions
	console.log('Title-genre assignments...');
	let tgCount = 0;
	for (let i = 0; i < TITLES.length; i++) {
		for (const slug of TITLES[i].genres) {
			if (genreMap[slug]) {
				await pb.collection('title_genres').create({ title: titleIds[i], genre: genreMap[slug] });
				tgCount++;
			}
		}
	}
	console.log(`  ${tgCount} title-genre records`);

	// 4. Seasons & Episodes
	console.log('Seasons & episodes...');
	let seasonCount = 0, episodeCount = 0;
	for (let i = 0; i < TITLES.length; i++) {
		const t = TITLES[i];
		if (t.type === 'series' && t.seasons) {
			for (let s = 1; s <= t.seasons; s++) {
				const season = await pb.collection('seasons').create({
					title: titleIds[i], season_number: s, name: `Season ${s}`,
				});
				seasonCount++;
				const epCount = randomInt(8, 13);
				for (let e = 1; e <= epCount; e++) {
					await pb.collection('episodes').create({
						season: season.id, episode_number: e, name: `Episode ${e}`,
						description: `${t.name} S${s}E${e}`, duration: randomInt(25, 65),
					});
					episodeCount++;
				}
			}
		}
	}
	console.log(`  ${seasonCount} seasons, ${episodeCount} episodes`);

	// 5. Cast & Crew
	console.log('Cast & crew...');
	const castIds: string[] = [];
	for (const c of CAST_CREW) {
		const r = await pb.collection('cast_crew').create({
			name: c.name, photo_url: `${TMDB}/w185${c.photo_path}`,
		});
		castIds.push(r.id);
	}
	console.log(`  ${CAST_CREW.length} cast/crew`);

	// 6. Title-Cast (assign 3 random cast per title)
	console.log('Title-cast assignments...');
	let tcCount = 0;
	for (let i = 0; i < TITLES.length; i++) {
		const shuffled = [...castIds].sort(() => Math.random() - 0.5);
		const count = randomInt(3, 5);
		for (let j = 0; j < count; j++) {
			await pb.collection('title_cast').create({
				title: titleIds[i], person: shuffled[j], role: 'actor', character_name: `Character ${j + 1}`,
			});
			tcCount++;
		}
	}
	console.log(`  ${tcCount} title-cast records`);

	// 7. Test user + profiles
	console.log('Test user...');
	try {
		const user = await pb.collection('users').create({
			email: 'test@kflix.dev', password: 'password123', passwordConfirm: 'password123', emailVisibility: true,
		});
		await pb.collection('profiles').create({ user: user.id, name: 'Keden', is_kids: false, maturity_level: '18+' });
		await pb.collection('profiles').create({ user: user.id, name: 'Kids', is_kids: true, maturity_level: '7+' });
		console.log('  1 user, 2 profiles');
	} catch (e: any) {
		console.log(`  User error: ${e.message}`);
	}

	console.log(`\n=== Seed Complete ===`);
	console.log(`  Genres:      ${GENRES.length}`);
	console.log(`  Titles:      ${TITLES.length}`);
	console.log(`  Seasons:     ${seasonCount}`);
	console.log(`  Episodes:    ${episodeCount}`);
	console.log(`  Cast/Crew:   ${CAST_CREW.length}`);
	console.log(`  Title-Genre: ${tgCount}`);
	console.log(`  Title-Cast:  ${tcCount}\n`);
}

// ============================================================
// MAIN
// ============================================================

async function main() {
	const email = process.env.PB_ADMIN_EMAIL || 'admin@kflix.dev';
	const password = process.env.PB_ADMIN_PASSWORD || 'admin12345';

	console.log('Connecting to PocketBase...');
	try {
		await pb.collection('_superusers').authWithPassword(email, password);
		console.log('Authenticated as admin');
	} catch (e: any) {
		console.error(`Auth failed: ${e.message}`);
		console.error('Make sure PocketBase is running (npm run pb:serve) and admin account exists.');
		process.exit(1);
	}

	const args = process.argv.slice(2);
	if (args.includes('--clear')) {
		await clear();
	} else {
		await clear();
		await seed();
	}
}

main().catch(console.error);
