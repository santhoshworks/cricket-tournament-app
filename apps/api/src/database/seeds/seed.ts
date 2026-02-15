import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

export async function seedDatabase(dataSource: DataSource) {
  console.log('🌱 Starting database seed...');

  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();

  try {
    await queryRunner.startTransaction();

    // 1. Create Organizations
    console.log('Creating organizations...');
    const orgResult = await queryRunner.query(`
      INSERT INTO organizations (id, name, slug, domain, theme_primary_color, theme_logo_url, created_at, updated_at)
      VALUES
        (gen_random_uuid(), 'Mumbai Cricket Association', 'mumbai-cricket', 'mumbai.cricket.com', '#004BA0', 'https://example.com/mumbai-logo.png', NOW(), NOW()),
        (gen_random_uuid(), 'Chennai Cricket Club', 'chennai-cricket', 'chennai.cricket.com', '#FDB913', 'https://example.com/chennai-logo.png', NOW(), NOW()),
        (gen_random_uuid(), 'Bangalore Premier League', 'bangalore-premier', 'bangalore.cricket.com', '#EC1C24', 'https://example.com/bangalore-logo.png', NOW(), NOW())
      RETURNING id, name
    `);
    console.log(`✓ Created ${orgResult.length} organizations`);

    const mumbaiOrgId = orgResult[0].id;
    const chennaiOrgId = orgResult[1].id;
    const bangaloreOrgId = orgResult[2].id;

    // 2. Create Users
    console.log('Creating users...');
    const hashedPassword = await bcrypt.hash('Cricket123!', 10);

    const userResult = await queryRunner.query(`
      INSERT INTO users (id, email, password_hash, first_name, last_name, role, organization_id, created_at, updated_at)
      VALUES
        (gen_random_uuid(), 'admin@cricket.com', $1, 'Admin', 'User', 'admin', $2, NOW(), NOW()),
        (gen_random_uuid(), 'scorer1@cricket.com', $1, 'John', 'Scorer', 'scorer', $2, NOW(), NOW()),
        (gen_random_uuid(), 'scorer2@cricket.com', $1, 'Sarah', 'Williams', 'scorer', $2, NOW(), NOW()),
        (gen_random_uuid(), 'organizer@cricket.com', $1, 'Mike', 'Johnson', 'organizer', $2, NOW(), NOW()),
        (gen_random_uuid(), 'user@cricket.com', $1, 'Test', 'User', 'user', $2, NOW(), NOW()),
        (gen_random_uuid(), 'chennai@cricket.com', $1, 'Chennai', 'Admin', 'admin', $3, NOW(), NOW()),
        (gen_random_uuid(), 'bangalore@cricket.com', $1, 'Bangalore', 'Admin', 'admin', $4, NOW(), NOW())
      RETURNING id, email
    `, [hashedPassword, mumbaiOrgId, chennaiOrgId, bangaloreOrgId]);
    console.log(`✓ Created ${userResult.length} users`);

    // 3. Create Tournaments
    console.log('Creating tournaments...');
    const tournamentResult = await queryRunner.query(`
      INSERT INTO tournaments (id, name, format, start_date, end_date, location, status, organization_id, created_at, updated_at)
      VALUES
        (gen_random_uuid(), 'Mumbai Premier League 2026', 'T20', '2026-06-01', '2026-06-30', 'Mumbai', 'active', $1, NOW(), NOW()),
        (gen_random_uuid(), 'Chennai Super Cup 2026', 'ODI', '2026-07-01', '2026-07-31', 'Chennai', 'draft', $2, NOW(), NOW()),
        (gen_random_uuid(), 'Bangalore Champions Trophy', 'T20', '2026-08-01', '2026-08-31', 'Bangalore', 'active', $3, NOW(), NOW()),
        (gen_random_uuid(), 'All-Star T20 Challenge', 'T20', '2026-09-01', '2026-09-15', 'Mumbai', 'scheduled', $1, NOW(), NOW())
      RETURNING id, name
    `, [mumbaiOrgId, chennaiOrgId, bangaloreOrgId]);
    console.log(`✓ Created ${tournamentResult.length} tournaments`);

    const mumbaiTournamentId = tournamentResult[0].id;
    const chennaiTournamentId = tournamentResult[1].id;
    const bangaloreTournamentId = tournamentResult[2].id;

    // 4. Create Teams for Mumbai Tournament
    console.log('Creating teams...');
    const teamResult = await queryRunner.query(`
      INSERT INTO teams (id, name, logo_url, tournament_id, created_at, updated_at)
      VALUES
        -- Mumbai Tournament Teams
        (gen_random_uuid(), 'Mumbai Indians', 'https://example.com/mi.png', $1, NOW(), NOW()),
        (gen_random_uuid(), 'Delhi Capitals', 'https://example.com/dc.png', $1, NOW(), NOW()),
        (gen_random_uuid(), 'Kolkata Knights', 'https://example.com/kk.png', $1, NOW(), NOW()),
        (gen_random_uuid(), 'Punjab Kings', 'https://example.com/pk.png', $1, NOW(), NOW()),

        -- Chennai Tournament Teams
        (gen_random_uuid(), 'Chennai Super Kings', 'https://example.com/csk.png', $2, NOW(), NOW()),
        (gen_random_uuid(), 'Royal Challengers', 'https://example.com/rcb.png', $2, NOW(), NOW()),
        (gen_random_uuid(), 'Hyderabad Sunrisers', 'https://example.com/hs.png', $2, NOW(), NOW()),
        (gen_random_uuid(), 'Rajasthan Royals', 'https://example.com/rr.png', $2, NOW(), NOW()),

        -- Bangalore Tournament Teams
        (gen_random_uuid(), 'Bangalore Blasters', 'https://example.com/bb.png', $3, NOW(), NOW()),
        (gen_random_uuid(), 'Mysore Warriors', 'https://example.com/mw.png', $3, NOW(), NOW()),
        (gen_random_uuid(), 'Hubli Tigers', 'https://example.com/ht.png', $3, NOW(), NOW()),
        (gen_random_uuid(), 'Mangalore Mavericks', 'https://example.com/mm.png', $3, NOW(), NOW())
      RETURNING id, name
    `, [mumbaiTournamentId, chennaiTournamentId, bangaloreTournamentId]);
    console.log(`✓ Created ${teamResult.length} teams`);

    // Get team IDs for matches
    const mumbaiTeams = teamResult.slice(0, 4);
    const chennaiTeams = teamResult.slice(4, 8);
    const bangaloreTeams = teamResult.slice(8, 12);

    // 5. Create Matches
    console.log('Creating matches...');
    const matchesData = [];

    // Mumbai tournament matches (round-robin)
    for (let i = 0; i < mumbaiTeams.length; i++) {
      for (let j = i + 1; j < mumbaiTeams.length; j++) {
        const matchDate = new Date('2026-06-01');
        matchDate.setDate(matchDate.getDate() + matchesData.length);

        matchesData.push({
          tournamentId: mumbaiTournamentId,
          teamAId: mumbaiTeams[i].id,
          teamBId: mumbaiTeams[j].id,
          scheduledAt: matchDate.toISOString(),
          venue: `Wankhede Stadium - Match ${matchesData.length + 1}`,
          status: matchesData.length === 0 ? 'live' : matchesData.length < 3 ? 'completed' : 'scheduled'
        });
      }
    }

    // Create a few matches for other tournaments
    matchesData.push({
      tournamentId: bangaloreTournamentId,
      teamAId: bangaloreTeams[0].id,
      teamBId: bangaloreTeams[1].id,
      scheduledAt: new Date('2026-08-01').toISOString(),
      venue: 'Chinnaswamy Stadium',
      status: 'scheduled'
    });

    for (const match of matchesData) {
      await queryRunner.query(`
        INSERT INTO matches (
          id, tournament_id, team_a_id, team_b_id,
          scheduled_at, venue, status,
          team_a_runs, team_a_wickets, team_a_overs,
          team_b_runs, team_b_wickets, team_b_overs,
          toss_winner, toss_decision, winner_id,
          created_at, updated_at
        )
        VALUES (
          gen_random_uuid(), $1, $2, $3,
          $4, $5, $6,
          ${match.status === 'completed' ? 'FLOOR(RANDOM() * 200 + 100)' : 'NULL'},
          ${match.status === 'completed' ? 'FLOOR(RANDOM() * 10)' : 'NULL'},
          ${match.status === 'completed' ? '20' : 'NULL'},
          ${match.status === 'completed' ? 'FLOOR(RANDOM() * 200 + 100)' : 'NULL'},
          ${match.status === 'completed' ? 'FLOOR(RANDOM() * 10)' : 'NULL'},
          ${match.status === 'completed' ? '20' : 'NULL'},
          ${match.status !== 'scheduled' ? '$2' : 'NULL'},
          ${match.status !== 'scheduled' ? "'bat'" : 'NULL'},
          ${match.status === 'completed' ? '$2' : 'NULL'},
          NOW(), NOW()
        )
      `, [
        match.tournamentId,
        match.teamAId,
        match.teamBId,
        match.scheduledAt,
        match.venue,
        match.status
      ]);
    }
    console.log(`✓ Created ${matchesData.length} matches`);

    // 6. Create sample players for first team
    console.log('Creating players...');
    const players = [
      'Rohit Sharma', 'Virat Kohli', 'KL Rahul', 'Hardik Pandya',
      'Jasprit Bumrah', 'Ravindra Jadeja', 'Rishabh Pant', 'Shubman Gill',
      'Mohammed Shami', 'Yuzvendra Chahal', 'Suryakumar Yadav'
    ];

    for (const playerName of players) {
      const [firstName, ...lastNameParts] = playerName.split(' ');
      await queryRunner.query(`
        INSERT INTO players (
          id, first_name, last_name, role, batting_style, bowling_style,
          team_id, jersey_number, created_at, updated_at
        )
        VALUES (
          gen_random_uuid(), $1, $2,
          CASE WHEN RANDOM() < 0.3 THEN 'batsman' WHEN RANDOM() < 0.6 THEN 'bowler' ELSE 'all_rounder' END,
          CASE WHEN RANDOM() < 0.5 THEN 'right_handed' ELSE 'left_handed' END,
          CASE WHEN RANDOM() < 0.7 THEN 'fast' ELSE 'spin' END,
          $3, FLOOR(RANDOM() * 99 + 1), NOW(), NOW()
        )
      `, [firstName, lastNameParts.join(' '), mumbaiTeams[0].id]);
    }
    console.log(`✓ Created ${players.length} players`);

    await queryRunner.commitTransaction();

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - ${orgResult.length} organizations`);
    console.log(`   - ${userResult.length} users`);
    console.log(`   - ${tournamentResult.length} tournaments`);
    console.log(`   - ${teamResult.length} teams`);
    console.log(`   - ${matchesData.length} matches`);
    console.log(`   - ${players.length} players`);
    console.log('\n👤 Test Accounts:');
    console.log('   Email: admin@cricket.com');
    console.log('   Email: scorer1@cricket.com');
    console.log('   Email: user@cricket.com');
    console.log('   Password: Cricket123! (all accounts)\n');

  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await queryRunner.release();
  }
}
