const passport = require('passport');
const { ExtractJwt } = require('passport-jwt');
const JwtStrategy = require('passport-jwt').Strategy;
const model = require('../models');
const options = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: process.env.JWT_SECRET,
};



passport.use( 
  new JwtStrategy(options, async (jwtPayload, done) => {
    try {
      const {email} = jwtPayload;
      const user = await model.User.findOne({ where : {email} });  
      if (!user) return done(null,false);
      if (!user.isEmailConfirmed) return done(null,false);

      return done(null, user);
    } catch (error) {
      return done(error,false);
    }
  })
);

module.exports = passport;