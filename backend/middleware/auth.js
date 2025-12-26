import Session from '../models/Session.js';

// Create a MongoDB session storage adapter compatible with Shopify's session storage interface
class MongooseSessionStorage {
  async storeSession(session) {
    // Convert session to plain object if it has methods
    const sessionData = {
      id: session.id,
      shop: session.shop,
      state: session.state,
      isOnline: session.isOnline || false,
      scope: session.scope || null,
      expires: session.expires || null,
      accessToken: session.accessToken,
      userId: session.userId || null,
      firstName: session.firstName || null,
      lastName: session.lastName || null,
      email: session.email || null,
      accountOwner: session.accountOwner || false,
      locale: session.locale || null,
      collaborator: session.collaborator || false,
      emailVerified: session.emailVerified || false,
      refreshToken: session.refreshToken || null,
      refreshTokenExpires: session.refreshTokenExpires || null
    };

    await Session.findOneAndUpdate(
      { id: session.id },
      sessionData,
      { upsert: true, new: true }
    );
  }

  async loadSession(id) {
    const sessionDoc = await Session.findOne({ id });
    if (!sessionDoc) return undefined;
    
    // Return a session-like object with isActive method
    const session = {
      id: sessionDoc.id,
      shop: sessionDoc.shop,
      state: sessionDoc.state,
      isOnline: sessionDoc.isOnline,
      scope: sessionDoc.scope,
      expires: sessionDoc.expires,
      accessToken: sessionDoc.accessToken,
      userId: sessionDoc.userId,
      firstName: sessionDoc.firstName,
      lastName: sessionDoc.lastName,
      email: sessionDoc.email,
      accountOwner: sessionDoc.accountOwner,
      locale: sessionDoc.locale,
      collaborator: sessionDoc.collaborator,
      emailVerified: sessionDoc.emailVerified,
      refreshToken: sessionDoc.refreshToken,
      refreshTokenExpires: sessionDoc.refreshTokenExpires,
      // Add isActive method
      isActive() {
        if (!this.expires) return true;
        return new Date() < new Date(this.expires);
      }
    };
    
    return session;
  }

  async deleteSession(id) {
    await Session.deleteOne({ id });
    return true;
  }

  async deleteSessions(ids) {
    await Session.deleteMany({ id: { $in: ids } });
    return true;
  }

  async findSessionsByShop(shop) {
    const sessions = await Session.find({ shop });
    return sessions.map(sessionDoc => {
      const session = {
        id: sessionDoc.id,
        shop: sessionDoc.shop,
        state: sessionDoc.state,
        isOnline: sessionDoc.isOnline,
        scope: sessionDoc.scope,
        expires: sessionDoc.expires,
        accessToken: sessionDoc.accessToken,
        userId: sessionDoc.userId,
        firstName: sessionDoc.firstName,
        lastName: sessionDoc.lastName,
        email: sessionDoc.email,
        accountOwner: sessionDoc.accountOwner,
        locale: sessionDoc.locale,
        collaborator: sessionDoc.collaborator,
        emailVerified: sessionDoc.emailVerified,
        refreshToken: sessionDoc.refreshToken,
        refreshTokenExpires: sessionDoc.refreshTokenExpires,
        // Add isActive method
        isActive() {
          if (!this.expires) return true;
          return new Date() < new Date(this.expires);
        }
      };
      return session;
    });
  }
}

// Simple auth middleware for Express backend
export const authenticateAdmin = async (req, res, next) => {
  try {
    const shop = req.headers['x-shopify-shop-domain'] || req.query.shop;
    
    if (!shop) {
      return res.status(401).json({ error: 'Shop parameter is required' });
    }

    req.shop = shop;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
};

export { MongooseSessionStorage };
